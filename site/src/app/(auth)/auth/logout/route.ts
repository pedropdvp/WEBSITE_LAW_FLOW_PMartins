import config from '@payload-config'
import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'

import { discovery, lawflowChecker, lawflowPostLogoutURI, refreshLawflowToken, revokeLexvisionSessions } from '@/auth/lawflow'
import { lawflowEscritorio } from '@/auth/lawflow-escritorio'
import { LAWFLOW_COOKIE, lawflowSessionKey, readLawflowCookie } from '@/auth/lawflow-session'
import { cookieOptions, SESSION_COOKIE } from '@/auth/session'
import { writeAudit } from '@/hooks/audit'
import { env } from '@/lib/env'

export const dynamic = 'force-dynamic'

/**
 * Termina a sessão neste site. A sessão Microsoft ou Google do utilizador (Outlook,
 * Gmail) mantém-se, de propósito: sair do back-office não deve desligar o email.
 *
 * Com «Entrar com LawFlow» (plano CRM/ERP, fase 3) termina todas as sessões da pessoa,
 * também no LawFlow (V077), e a sessão no fornecedor de identidade. Se o LexVision não
 * responder, sai na mesma deste site (e o registo diz que as outras ficaram).
 */
export async function GET(req: NextRequest) {
  // Uma ligação noutro site não termina a sessão de ninguém (CSRF).
  if (req.headers.get('sec-fetch-site') === 'cross-site') return NextResponse.redirect(new URL('/admin', env.serverURL))
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers }).catch(() => ({ user: null }))

  // Login por palavra-passe: a sessão apaga-se também no servidor, para uma cópia do cookie deixar de valer.
  const sid = (user as { _sid?: string } | null)?._sid
  if (user && sid) {
    const sessions = ((user as { sessions?: { id: string }[] | null }).sessions ?? []).filter((s) => s.id !== sid)
    await payload
      .update({ collection: 'users', id: user.id, data: { sessions } as never, depth: 0, overrideAccess: true, context: { skipAudit: true } })
      .catch((e) => payload.logger.error({ err: e }, 'Sair: a sessão não foi apagada no servidor.'))
  }

  let target = new URL('/admin/login?saiu=1', env.serverURL).toString()
  const lawflow = await readLawflowCookie(req.headers)
  if (lawflow) {
    const key = lawflowSessionKey(lawflow)
    let revoked = false
    try {
      // O pedido precisa de um escritório da pessoa: o ligado ao website.
      const escritorio = await lawflowEscritorio(payload)
      if (escritorio) {
        revoked = await revokeLexvisionSessions(lawflowChecker.accessToken(key) ?? lawflow.accessToken, escritorio)
        if (!revoked) {
          const renewed = await refreshLawflowToken(lawflow.refreshToken)
          revoked = renewed ? await revokeLexvisionSessions(renewed, escritorio) : false
        }
      }
      const meta = await discovery()
      if (meta.end_session_endpoint) {
        const end = new URL(meta.end_session_endpoint)
        end.searchParams.set('client_id', env.lawflow.clientId)
        end.searchParams.set('post_logout_redirect_uri', lawflowPostLogoutURI())
        target = end.toString()
      }
    } catch {
      // O LexVision ou o fornecedor não responderam: sai só deste site.
    }
    lawflowChecker.forget(key)
    if (user) {
      await writeAudit(payload, {
        evento: 'logout',
        utilizador: user.id,
        detalhe: revoked ? 'LawFlow: todas as sessões terminadas' : 'LawFlow: só neste site (o LexVision não respondeu)',
      })
    }
  } else if (user) {
    await writeAudit(payload, { evento: 'logout', utilizador: user.id })
  }

  const res = NextResponse.redirect(target)
  res.cookies.set(SESSION_COOKIE, '', cookieOptions(0))
  res.cookies.set(LAWFLOW_COOKIE, '', cookieOptions(0))
  res.cookies.set('payload-token', '', cookieOptions(0))
  res.headers.set('Cache-Control', 'no-store')
  return res
}
