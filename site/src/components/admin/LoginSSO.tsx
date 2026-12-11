import config from '@payload-config'
import { getPayload } from 'payload'
import React, { Suspense } from 'react'

import { lawflowEscritorio } from '@/auth/lawflow-escritorio'
import { entraConfigured, googleConfigured, lawflowConfigured } from '@/lib/env'

import { LoginBotoes } from './LoginBotoes'

/**
 * Ecrã de login: no servidor, vê que logins estão configurados (as chaves nunca vão para o navegador).
 * «Entrar com LawFlow» só aparece com o website ligado a um escritório (Plataforma).
 */
export default async function LoginSSO() {
  const lawflow = lawflowConfigured() && Boolean(await lawflowEscritorio(await getPayload({ config })))
  return (
    <Suspense>
      <LoginBotoes google={googleConfigured()} microsoft={entraConfigured()} lawflow={lawflow} />
    </Suspense>
  )
}
