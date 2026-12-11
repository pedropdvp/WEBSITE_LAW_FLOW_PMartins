/**
 * Garante que o ficheiro enviado pelo back-office fica no Vercel Blob, intacto e
 * com o nome que o registo guarda (Payload 3.90.2 com envio direto, clientUploads).
 *
 * Dois problemas, vistos com o logotipo em GIF a 20-11-2026:
 *
 * 1. Num GIF ou WebP, o Payload volta a codificá-lo com o sharp, apaga o
 *    `clientUploadContext` e o plugin de armazenamento reenvia-o. O adaptador do
 *    Vercel Blob só lê `file.data`, que vem vazio com ficheiros temporários: o
 *    original ficava substituído por um ficheiro de 0 bytes.
 * 2. Se já existir um ficheiro com o mesmo nome, o navegador envia-o com o nome
 *    original, mas o registo fica com outro (ex.: logo-2.gif). O site procurava
 *    um ficheiro que não existe (404).
 *
 * Antes da operação, o Payload já descarregou o ficheiro enviado para um ficheiro
 * temporário. Guarda-se então o `clientUploadContext` e, num GIF/WebP/TIFF (que o
 * sharp vai recodificar), uma cópia do original. Antes de gravar:
 * - mesmo nome: repõe-se o contexto e o plugin deixa o original tal como o
 *   navegador o enviou (o logotipo não pode ser alterado);
 * - nome diferente: o plugin envia o original, sem recodificação, com o nome do
 *   registo.
 * Num envio pelo servidor com ficheiro temporário, lê-se esse ficheiro para o buffer.
 */
import { readFile } from 'fs/promises'
import type { CollectionBeforeChangeHook, CollectionBeforeOperationHook, PayloadRequest } from 'payload'

const CHAVE_CONTEXTO = 'wsbClientUploadContext'
const CHAVE_ORIGINAL = 'wsbClientUploadOriginal'
/** Tipos que o Payload recodifica com o sharp (uploads/isAnimatedImage.js). */
const RECODIFICADOS = ['image/gif', 'image/webp', 'image/tiff']

type FicheiroPedido = {
  name?: string
  mimetype?: string
  clientUploadContext?: unknown
  data?: Buffer
  tempFilePath?: string
  size?: number
}

const ficheiro = (req: PayloadRequest) => req.file as FicheiroPedido | undefined

export const guardarEnvioDireto: CollectionBeforeOperationHook = async ({ args, req }) => {
  const f = ficheiro(req)
  if (!f?.clientUploadContext) return args
  const extra: Record<string, unknown> = { [CHAVE_CONTEXTO]: f.clientUploadContext }
  if (f.tempFilePath && f.mimetype && RECODIFICADOS.includes(f.mimetype)) {
    extra[CHAVE_ORIGINAL] = await readFile(f.tempFilePath)
  } else if (f.data?.length && f.mimetype && RECODIFICADOS.includes(f.mimetype)) {
    extra[CHAVE_ORIGINAL] = Buffer.from(f.data)
  }
  req.context = { ...(req.context ?? {}), ...extra }
  return args
}

export const reporEnvioDireto: CollectionBeforeChangeHook = async ({ data, req }) => {
  const f = ficheiro(req)
  const contexto = req.context?.[CHAVE_CONTEXTO]
  const original = req.context?.[CHAVE_ORIGINAL] as Buffer | undefined
  if (req.context) {
    delete req.context[CHAVE_CONTEXTO]
    delete req.context[CHAVE_ORIGINAL]
  }
  if (!f) return data

  if (contexto) {
    const enviado = f.name
    const final = typeof data?.filename === 'string' ? data.filename : enviado
    if (enviado && final && final !== enviado) {
      // O navegador guardou o ficheiro com o nome original; o registo ficou com outro.
      // Os outros tipos não são recodificados: o ficheiro temporário é o original.
      const bytes = original ?? (f.tempFilePath ? await readFile(f.tempFilePath) : f.data)
      if (!bytes?.length) throw new Error('Não foi possível ler o ficheiro enviado. Tente carregá-lo de novo.')
      f.data = bytes
      delete f.clientUploadContext
      return { ...data, filesize: bytes.length }
    }
    if (!f.clientUploadContext) f.clientUploadContext = contexto
    return data
  }

  if (!f.clientUploadContext && f.tempFilePath && (!f.data || f.data.length === 0)) {
    f.data = await readFile(f.tempFilePath)
  }
  return data
}
