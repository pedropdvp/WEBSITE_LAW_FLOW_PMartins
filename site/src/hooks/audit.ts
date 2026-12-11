/**
 * Registo de auditoria: quem alterou o quê, e todas as tentativas de login.
 * Só o sócio lê; ninguém edita nem apaga pelo painel ou pela API.
 */
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  Payload,
  PayloadRequest,
} from 'payload'

export const AUDIT_SLUG = 'registos-auditoria'

export type AuditEvent =
  | 'criacao'
  | 'alteracao'
  | 'rascunho'
  | 'publicacao'
  | 'eliminacao'
  | 'login'
  | 'login_recusado'
  | 'logout'
  | 'conta_associada'
  | 'conta_criada_lawflow'
  | 'pedido_lawflow'
  | 'pedido_lawflow_falhou'
  | 'sessoes_terminadas'
  | 'exportacao'

export async function writeAudit(
  payload: Payload,
  entry: {
    evento: AuditEvent
    utilizador?: number | string | null
    recurso?: string
    documento?: string
    detalhe?: string
    ip?: string | null
  },
  req?: PayloadRequest,
): Promise<void> {
  try {
    await payload.create({
      collection: AUDIT_SLUG,
      data: {
        evento: entry.evento,
        utilizador: entry.utilizador ? Number(entry.utilizador) : undefined,
        recurso: entry.recurso,
        documento: entry.documento,
        detalhe: entry.detalhe?.slice(0, 1000),
        ip: entry.ip ?? undefined,
      },
      overrideAccess: true,
      req,
    })
  } catch (e) {
    // A auditoria nunca deve bloquear o trabalho; o erro fica no registo do servidor.
    payload.logger.error({ err: e }, 'Falha ao gravar registo de auditoria')
  }
}

function clientIP(req: PayloadRequest): string | null {
  const h = req.headers
  return h?.get('x-forwarded-for')?.split(',')[0]?.trim() ?? h?.get('x-real-ip') ?? null
}

const userId = (req: PayloadRequest) => (req.user ? (req.user.id as number | string) : null)

export const auditCollectionChange: CollectionAfterChangeHook = async ({
  collection,
  doc,
  operation,
  req,
  context,
}) => {
  if (collection.slug === AUDIT_SLUG || context?.skipAudit) return doc
  const status = (doc as { _status?: string })._status
  const evento: AuditEvent =
    (context?.auditEvent as AuditEvent) ??
    (status === 'draft' ? 'rascunho' : status === 'published' ? 'publicacao' : operation === 'create' ? 'criacao' : 'alteracao')
  await writeAudit(
    req.payload,
    {
      evento,
      utilizador: userId(req),
      recurso: collection.slug,
      documento: String(doc.id),
      ip: clientIP(req),
    },
    req,
  )
  return doc
}

export const auditCollectionDelete: CollectionAfterDeleteHook = async ({ collection, doc, req }) => {
  if (collection.slug === AUDIT_SLUG) return doc
  await writeAudit(
    req.payload,
    {
      evento: 'eliminacao',
      utilizador: userId(req),
      recurso: collection.slug,
      documento: String(doc.id),
      ip: clientIP(req),
    },
    req,
  )
  return doc
}

export const auditGlobalChange: GlobalAfterChangeHook = async ({ global, doc, req }) => {
  await writeAudit(
    req.payload,
    { evento: 'alteracao', utilizador: userId(req), recurso: `global:${global.slug}`, ip: clientIP(req) },
    req,
  )
  return doc
}
