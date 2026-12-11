import { mkdtemp, rm, writeFile } from 'fs/promises'
import os from 'os'
import path from 'path'
import type { PayloadRequest } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { guardarEnvioDireto, reporEnvioDireto } from './original-upload'

type Ficheiro = {
  name?: string
  mimetype?: string
  clientUploadContext?: unknown
  data?: Buffer
  tempFilePath?: string
}

const pedido = (file?: Ficheiro) => ({ file, context: {} }) as unknown as PayloadRequest
// Os hooks só usam args, data e req.
const antes = (req: PayloadRequest) =>
  (guardarEnvioDireto as (a: unknown) => Promise<unknown>)({ args: {}, operation: 'create', req, context: req.context })
const gravar = (req: PayloadRequest, data: Record<string, unknown> = { a: 1 }) =>
  (reporEnvioDireto as (a: unknown) => Promise<Record<string, unknown>>)({ data, req, context: req.context })

let pasta = ''
const temp = async (nome: string, conteudo: string) => {
  const p = path.join(pasta, nome)
  await writeFile(p, Buffer.from(conteudo))
  return p
}
beforeAll(async () => {
  pasta = await mkdtemp(path.join(os.tmpdir(), 'wsb-upload-'))
})
afterAll(async () => {
  if (pasta) await rm(pasta, { recursive: true, force: true })
})

describe('ficheiro enviado diretamente para o Vercel Blob', () => {
  it('GIF com o mesmo nome: repõe o clientUploadContext que o Payload apaga ao recodificar', async () => {
    const ctx = { prefix: '', signedReceipt: 'x' }
    const tempFilePath = await temp('a.gif', 'GIF89a-original')
    const req = pedido({ name: 'logo.gif', mimetype: 'image/gif', clientUploadContext: ctx, data: Buffer.alloc(0), tempFilePath })
    await antes(req)
    delete (req.file as Ficheiro).clientUploadContext // o que o Payload faz num GIF
    await expect(gravar(req, { filename: 'logo.gif' })).resolves.toEqual({ filename: 'logo.gif' })
    expect((req.file as Ficheiro).clientUploadContext).toBe(ctx)
  })

  it('GIF com nome já existente: envia o original, mesmo depois de o sharp reescrever o ficheiro temporário', async () => {
    const tempFilePath = await temp('b.gif', 'GIF89a-original')
    const req = pedido({ name: 'logo.gif', mimetype: 'image/gif', clientUploadContext: { prefix: '' }, data: Buffer.alloc(0), tempFilePath })
    await antes(req)
    await writeFile(tempFilePath, Buffer.from('GIF-recodificado')) // generateFileData
    delete (req.file as Ficheiro).clientUploadContext
    const r = await gravar(req, { filename: 'logo-2.gif', filesize: 1 })
    expect((req.file as Ficheiro).data?.toString()).toBe('GIF89a-original')
    expect((req.file as Ficheiro).clientUploadContext).toBeUndefined()
    expect(r).toEqual({ filename: 'logo-2.gif', filesize: 'GIF89a-original'.length })
  })

  it('PNG com nome já existente: envia o ficheiro temporário com o nome do registo', async () => {
    const tempFilePath = await temp('c.png', 'PNG-original')
    const req = pedido({ name: 'logo.png', mimetype: 'image/png', clientUploadContext: { prefix: '' }, data: Buffer.alloc(0), tempFilePath })
    await antes(req)
    const r = await gravar(req, { filename: 'logo-2.png' })
    expect((req.file as Ficheiro).data?.toString()).toBe('PNG-original')
    expect((req.file as Ficheiro).clientUploadContext).toBeUndefined()
    expect(r.filesize).toBe('PNG-original'.length)
  })

  it('PNG com o mesmo nome: não mexe em nada', async () => {
    const ctx = { prefix: '', signedReceipt: 'y' }
    const req = pedido({ name: 'logo.png', mimetype: 'image/png', clientUploadContext: ctx, data: Buffer.alloc(0) })
    await antes(req)
    await gravar(req, { filename: 'logo.png' })
    expect((req.file as Ficheiro).clientUploadContext).toBe(ctx)
    expect((req.file as Ficheiro).data?.length).toBe(0)
  })

  it('nome já existente sem conteúdo disponível: falha com uma mensagem clara', async () => {
    const req = pedido({ name: 'logo.png', mimetype: 'image/png', clientUploadContext: { prefix: '' }, data: Buffer.alloc(0) })
    await antes(req)
    await expect(gravar(req, { filename: 'logo-2.png' })).rejects.toThrow('Não foi possível ler o ficheiro enviado')
  })

  it('envio pelo servidor com ficheiro temporário: lê o ficheiro para o buffer', async () => {
    const tempFilePath = await temp('d.gif', 'GIF89a-teste')
    const req = pedido({ tempFilePath, data: Buffer.alloc(0) })
    await antes(req)
    await gravar(req)
    expect((req.file as Ficheiro).data?.toString()).toBe('GIF89a-teste')
  })

  it('sem ficheiro no pedido: não faz nada', async () => {
    const req = pedido()
    await antes(req)
    await expect(gravar(req)).resolves.toEqual({ a: 1 })
  })
})
