/**
 * Fluxo de aprovação: advogados e assistentes só gravam rascunhos; publicar,
 * despublicar e repor versões é exclusivo do sócio.
 *
 * A regra corre no servidor, antes de cada operação, e por isso vale também
 * para chamadas diretas à API, não só para o botão "Publicar" do painel.
 */
import { APIError, type CollectionBeforeOperationHook } from 'payload'

import { isSocio } from './roles'

export const onlySocioPublishes: CollectionBeforeOperationHook = ({ args, operation, req }) => {
  // Operações internas (seed, migrações) correm sem utilizador.
  if (!req.user || isSocio(req.user)) return args

  if (operation === 'restoreVersion') {
    throw new APIError('Só o sócio pode repor versões anteriores.', 403)
  }

  if (operation === 'create' || operation === 'update') {
    const a = args as {
      data?: { _status?: unknown }
      draft?: boolean
      publishAllLocales?: boolean
      unpublishAllLocales?: boolean
    }
    // O Payload publica mesmo com draft=true quando os dados trazem _status "published".
    const onlyDraft =
      a.draft === true &&
      a.data?._status !== 'published' &&
      !a.publishAllLocales &&
      !a.unpublishAllLocales
    if (!onlyDraft) {
      throw new APIError(
        'Só o sócio pode publicar. Guarde como rascunho para enviar para aprovação.',
        403,
      )
    }
  }
  return args
}
