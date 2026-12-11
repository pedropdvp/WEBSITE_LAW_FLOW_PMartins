/**
 * Carga inicial do back-office a partir dos dados confirmados:
 * ../content/seed.json, o logotipo original e as fotografias da equipa.
 *
 * Idempotente: pode correr várias vezes sem duplicar. Uso: pnpm seed
 */
import 'dotenv/config'

import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import config from '@payload-config'
import { getPayload, type Payload } from 'payload'

import { env } from '@/lib/env'
import { ehAgendamento, PAGINAS_DE_LISTA } from '@/lib/paginas-fixas'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(dirname, '../../..') // pasta "Código"

type Seed = {
  escritorio: { denominacao: string; proposta_valor: string; email_geral: string | null; telefone_geral: string | null; linkedin: string | null }
  faixa_confianca: { n: number; t: string }[]
  escritorios: {
    id: string
    nome: string
    morada: string
    codigo_postal: string | null
    cidade: string
    telefone: string | null
    telefone_alternativo: string | null
    email: string | null
  }[]
  equipa: { slug: string; nome: string; foto?: string }[]
  areas: { slug: string; nome: string; curto?: string; subareas: (string | { nome: string; detalhe?: string })[] }[]
  paginas: { slug: string; titulo: string; a_implementar: boolean; paragrafos: string[] | null }[]
}

const seed: Seed = JSON.parse(readFileSync(path.join(ROOT, 'content/seed.json'), 'utf8'))

/* Frases curtas das áreas de prática (exemplo: substituir pelas do cliente). */
const FRASES: Record<string, { curto: string; frase: string }> = {
  'direito-civil': { curto: 'Civil', frase: 'Contratos, responsabilidade civil e arrendamento.' },
  'direito-da-familia-e-sucessoes': { curto: 'Família', frase: 'Divórcio, responsabilidades parentais e heranças.' },
  'direito-do-trabalho': { curto: 'Trabalho', frase: 'Apoio a trabalhadores e empregadores.' },
  'direito-societario-e-comercial': { curto: 'Societário', frase: 'Sociedades, contratos comerciais e insolvência.' },
  'direito-imobiliario': { curto: 'Imobiliário', frase: 'Compra e venda, due diligence e licenciamento.' },
  'imigracao-e-nacionalidade': { curto: 'Imigração', frase: 'Vistos, autorizações de residência e nacionalidade.' },
  'direito-fiscal': { curto: 'Fiscal', frase: 'Planeamento e contencioso tributário.' },
}
const DETALHE_CONFIANCA = [
  'Prática jurídica contínua',
  'Lisboa e Porto',
  'Do direito civil ao fiscal',
  'Português, inglês, espanhol',
]
const MENU: [string, string][] = [
  ['Início', '/'],
  ['Sobre Nós', '/sobre-nos'],
  ['Equipa', '/equipa'],
  ['Áreas de Prática', '/areas-de-pratica'],
  ['Agendamento', '/agendamento'],
  ['Artigos & Publicações', '/artigos'],
  ['Contactos', '/contactos'],
]

/* Páginas legais sem texto final: faixa "A implementar" e texto provisório (CLAUDE.md). */
const LOREM =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vestibulum id ligula porta felis euismod semper. Maecenas sed diam eget risus varius blandit sit amet non magna. Nullam quis risus eget urna mollis ornare vel eu leo.'
const PAGINAS_LEGAIS: [string, string][] = [
  ['Política de Privacidade', 'politica-de-privacidade'],
  ['Política de Cookies', 'politica-de-cookies'],
]

/** Texto simples em parágrafos, no formato do editor de texto rico (Lexical). */
function lexicalParagrafos(paragrafos: string[]) {
  return {
    root: {
      type: 'root',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: 'ltr' as const,
      children: paragrafos.map((text) => ({
        type: 'paragraph',
        format: '' as const,
        indent: 0,
        version: 1,
        direction: 'ltr' as const,
        textFormat: 0,
        textStyle: '',
        children: [{ type: 'text', text, format: 0, detail: 0, mode: 'normal', style: '', version: 1 }],
      })),
    },
  }
}

/** Só os campos ainda vazios no back-office; nunca sobrepõe o que o escritório editou. */
function soVazios<T extends Record<string, unknown>>(atual: object, novos: T): Partial<T> {
  const a = atual as Record<string, unknown>
  return Object.fromEntries(
    Object.entries(novos).filter(([k, v]) => v != null && v !== '' && (a[k] == null || a[k] === '')),
  ) as Partial<T>
}

async function findOne(payload: Payload, collection: 'organizacoes' | 'escritorios' | 'areas' | 'advogados' | 'users' | 'media' | 'paginas', field: string, value: string) {
  const res = await payload.find({ collection, where: { [field]: { equals: value } }, limit: 1, depth: 0, overrideAccess: true })
  return res.docs[0] as { id: number } | undefined
}

async function upsertMedia(payload: Payload, file: string, alt: string): Promise<number> {
  const filename = path.basename(file)
  const existing = await findOne(payload, 'media', 'filename', filename)
  if (existing) return existing.id
  const doc = await payload.create({ collection: 'media', data: { alt }, filePath: file, overrideAccess: true })
  return doc.id
}

async function run() {
  const payload = await getPayload({ config })
  const log = (m: string) => payload.logger.info(`[seed] ${m}`)

  /*
   * Regra: o seed cria o que falta e nunca sobrepõe conteúdo editado no
   * back-office. A única exceção é a ligação ao Entra da organização, que vem
   * da configuração do servidor.
   */

  /* Organização interna (o escritório) */
  const orgExisting = await findOne(payload, 'organizacoes', 'tipo', 'escritorio')
  // Convidados do .env são acrescentados aos já existentes; nunca se removem aqui.
  const convidadosAtuais = orgExisting
    ? ((await payload.findByID({ collection: 'organizacoes', id: orgExisting.id, depth: 0, overrideAccess: true }))
        .emailsConvidados ?? []).map((c) => c.email.toLowerCase())
    : []
  const convidados = [...new Set([...convidadosAtuais, ...env.seedGuestEmails])]
  const entraData = {
    ...(env.entra.tenantId ? { entraTenantId: env.entra.tenantId } : {}),
    ...(env.seedEmailDomains.length ? { dominiosPermitidos: env.seedEmailDomains.map((dominio) => ({ dominio })) } : {}),
    ...(convidados.length > convidadosAtuais.length ? { emailsConvidados: convidados.map((email) => ({ email })) } : {}),
    ...(env.entra.tenantId && (env.seedEmailDomains.length || convidados.length) ? { permitirLogin: true } : {}),
  }
  const org = orgExisting
    ? await payload.update({ collection: 'organizacoes', id: orgExisting.id, data: entraData, overrideAccess: true })
    : await payload.create({
        collection: 'organizacoes',
        data: { nome: seed.escritorio.denominacao, tipo: 'escritorio', ativo: true, permitirLogin: false, ...entraData },
        overrideAccess: true,
      })
  log(`organização: ${org.nome} (login ${org.permitirLogin ? 'permitido' : 'desligado até configurar o Entra e os domínios'})`)
  log(`convidados autorizados: ${(org.emailsConvidados ?? []).map((c) => c.email).join(', ') || 'nenhum'}`)

  /* Escritórios */
  let criados = 0
  let preenchidos = 0
  for (const e of seed.escritorios) {
    const dados = {
      nome: e.nome,
      slug: e.id,
      morada: e.morada,
      cidade: e.cidade,
      codigoPostal: e.codigo_postal ?? undefined,
      telefone: e.telefone ?? undefined,
      telefoneAlternativo: e.telefone_alternativo ?? undefined,
      email: e.email ?? undefined,
    }
    const ex = await findOne(payload, 'escritorios', 'slug', e.id)
    if (!ex) {
      await payload.create({ collection: 'escritorios', data: dados, overrideAccess: true })
      criados++
      continue
    }
    const atual = await payload.findByID({ collection: 'escritorios', id: ex.id, depth: 0, overrideAccess: true })
    const faltam = soVazios(atual, dados)
    if (Object.keys(faltam).length) {
      await payload.update({ collection: 'escritorios', id: ex.id, data: faltam, overrideAccess: true })
      preenchidos++
    }
  }
  log(`escritórios criados: ${criados}, completados: ${preenchidos}`)

  /* Páginas legais (publicadas, com a faixa "A implementar") */
  const paginaIds: Record<string, number> = {}
  for (const [titulo, slug] of PAGINAS_LEGAIS) {
    const ex = await findOne(payload, 'paginas', 'slug', slug)
    paginaIds[slug] = ex
      ? ex.id
      : (
          await payload.create({
            collection: 'paginas',
            data: { titulo, slug, aImplementar: true, paginaJuridica: true, introducao: LOREM, _status: 'published' },
            overrideAccess: true,
          })
        ).id
  }

  /* Páginas do menu (Sobre Nós com o texto do escritório; as outras provisórias) */
  criados = 0
  for (const pg of seed.paginas) {
    if (await findOne(payload, 'paginas', 'slug', pg.slug)) continue
    await payload.create({
      collection: 'paginas',
      data: {
        titulo: pg.titulo,
        slug: pg.slug,
        aImplementar: pg.a_implementar,
        visivel: true,
        ...(pg.paragrafos
          ? { blocos: [{ blockType: 'texto' as const, corpo: lexicalParagrafos(pg.paragrafos) }] }
          : { introducao: LOREM }),
        _status: 'published',
      },
      overrideAccess: true,
    })
    criados++
  }
  log(`páginas do menu criadas: ${criados}`)

  /* Áreas de prática (publicadas) */
  criados = 0
  for (const [i, a] of seed.areas.entries()) {
    if (await findOne(payload, 'areas', 'slug', a.slug)) continue
    await payload.create({
      collection: 'areas',
      data: {
        nome: a.nome,
        slug: a.slug,
        ordem: (i + 1) * 10,
        curto: a.curto ?? FRASES[a.slug]?.curto,
        frase: FRASES[a.slug]?.frase,
        subareas: a.subareas.map((sub) => (typeof sub === 'string' ? { nome: sub } : sub)),
        _status: 'published',
      },
      overrideAccess: true,
    })
    criados++
  }
  log(`áreas criadas: ${criados}`)

  /* Equipa (publicada, com fotografias) */
  const advogadoIds: Record<string, number> = {}
  criados = 0
  for (const [i, p] of seed.equipa.entries()) {
    const ex = await findOne(payload, 'advogados', 'slug', p.slug)
    if (ex) {
      advogadoIds[p.slug] = ex.id
      continue
    }
    const fotografia = p.foto ? await upsertMedia(payload, path.join(ROOT, p.foto), `Fotografia de ${p.nome}`) : undefined
    const doc = await payload.create({
      collection: 'advogados',
      data: { nome: p.nome, slug: p.slug, ordem: (i + 1) * 10, fotografia, _status: 'published' },
      overrideAccess: true,
    })
    advogadoIds[p.slug] = doc.id
    criados++
  }
  log(`advogados criados: ${criados}`)

  /* Definições globais: só preenchidas se ainda estiverem vazias */
  const marca = await payload.findGlobal({ slug: 'marca', depth: 0, overrideAccess: true })
  if (!marca.nome) {
    await payload.updateGlobal({ slug: 'marca', data: { nome: seed.escritorio.denominacao }, overrideAccess: true })
  }
  // Textos primeiro: o título do destaque é obrigatório e a gravação do logotipo valida o global inteiro.
  const inicio = await payload.findGlobal({ slug: 'inicio', overrideAccess: true })
  if (!inicio.titulo) {
    await payload.updateGlobal({
      slug: 'inicio',
      data: {
        kicker: 'Sociedade de Advogados · Lisboa e Porto',
        titulo: seed.escritorio.proposta_valor,
        subtitulo:
          'Escritórios em Lisboa e no Porto. Marque a sua consulta presencial ou por videochamada.',
        confianca: seed.faixa_confianca.map((c, i) => ({ numero: String(c.n), titulo: c.t, detalhe: DETALHE_CONFIANCA[i] })),
      },
      overrideAccess: true,
    })
    log('início: textos de exemplo')
  }
  // Logotipo: só em Início → Cabeçalho (lib/logotipo.ts). Os campos guardam-se com os
  // nomes antigos: logotipoAnimadoClaro = modo claro, logotipoAnimado = modo escuro.
  const inicioLogo = await payload.findGlobal({ slug: 'inicio', depth: 0, overrideAccess: true })
  const alt = 'Escritório Exemplo, Sociedade de Advogados'
  if (!inicioLogo.logotipoAnimadoClaro && !inicioLogo.logotipoAnimadoClaroURL) {
    const claro = await upsertMedia(payload, path.join(ROOT, 'assets/logo/logotipo-exemplo.png'), alt)
    await payload.updateGlobal({ slug: 'inicio', data: { logotipoAnimadoClaro: claro }, overrideAccess: true })
    log('início: logotipo de exemplo carregado para o modo claro')
  }
  if (!inicioLogo.logotipoAnimado && !inicioLogo.logotipoAnimadoURL) {
    const escuro = await upsertMedia(payload, path.join(ROOT, 'assets/logo/logotipo-exemplo-invertido.png'), alt)
    await payload.updateGlobal({ slug: 'inicio', data: { logotipoAnimado: escuro }, overrideAccess: true })
    log('início: versão invertida de exemplo carregada para o modo escuro')
  }
  const rodape = await payload.findGlobal({ slug: 'rodape', depth: 0, overrideAccess: true })
  const rodapeFaltam = soVazios(rodape, {
    titulo: 'Chegue até nós',
    telefoneGeral: seed.escritorio.telefone_geral,
    emailGeral: seed.escritorio.email_geral,
  })
  if (Object.keys(rodapeFaltam).length) {
    await payload.updateGlobal({ slug: 'rodape', data: rodapeFaltam, overrideAccess: true })
    log(`rodapé: ${Object.keys(rodapeFaltam).join(', ')}`)
  }
  const tema = await payload.findGlobal({ slug: 'tema', overrideAccess: true })
  if (!tema.claro?.fundo) await payload.updateGlobal({ slug: 'tema', data: {}, overrideAccess: true })
  /* Links: lista única das ligações do site. Só se a coleção estiver vazia,
     para nunca sobrepor o que o escritório editou no back-office. */
  const linksExistentes = await payload.count({ collection: 'links', overrideAccess: true })
  if (linksExistentes.totalDocs === 0) {
    const novos = [
      // O Agendamento não tem link: entra nos menus pela visibilidade da página (04-11-2026).
      ...MENU.flatMap(([rotulo, endereco], i) =>
        ehAgendamento(endereco) ? [] : [{ rotulo, endereco, locais: ['menu-topo', 'menu-rodape'] as const, ordem: (i + 1) * 10 }],
      ),
      { rotulo: 'Política de Privacidade', endereco: '/politica-de-privacidade', locais: ['rodape-legal'] as const, ordem: 10 },
      { rotulo: 'Política de Cookies', endereco: '/politica-de-cookies', locais: ['rodape-legal'] as const, ordem: 20 },
      { rotulo: 'Mapa do site', endereco: '/mapa-do-site', locais: ['rodape-legal'] as const, ordem: 30 },
      {
        rotulo: 'Marcar consulta',
        endereco: '/contactos#formulario',
        locais: ['botao-topo', 'botoes-destaque', 'botoes-404'] as const,
        estilo: 'principal' as const,
        ordem: 10,
      },
      { rotulo: 'Conhecer a equipa', endereco: '/equipa', locais: ['botoes-destaque'] as const, estilo: 'secundario' as const, ordem: 20 },
      { rotulo: 'Voltar ao início', endereco: '/', locais: ['botoes-404'] as const, estilo: 'secundario' as const, ordem: 20 },
    ]
    for (const l of novos) {
      await payload.create({ collection: 'links', data: { ...l, locais: [...l.locais] }, overrideAccess: true })
    }
    log(`links: ${novos.length} ligações (menu, rodapé, botões)`)
  }
  /* Páginas de lista (/equipa, /areas-de-pratica, /artigos): título e introdução, com os textos atuais do site. */
  for (const [slug, t] of Object.entries(PAGINAS_DE_LISTA)) {
    if (await findOne(payload, 'paginas', 'slug', slug)) continue
    await payload.create({
      collection: 'paginas',
      data: { titulo: t.titulo, slug, introducao: t.introducao, aImplementar: false, _status: 'published' },
      overrideAccess: true,
    })
    log(`página de lista criada: /${slug}`)
  }
  /* 04-11-2026: o link do rodapé "Cookies" passa a "Política de Cookies" (só se ainda tiver o texto antigo). */
  const cookiesAntigo = await payload.find({
    collection: 'links',
    where: { and: [{ endereco: { equals: '/politica-de-cookies' } }, { rotulo: { equals: 'Cookies' } }] },
    depth: 0,
    overrideAccess: true,
  })
  for (const l of cookiesAntigo.docs) {
    await payload.update({ collection: 'links', id: l.id, data: { rotulo: 'Política de Cookies' }, overrideAccess: true })
    log('links: "Cookies" passou a "Política de Cookies"')
  }
  /* Redes sociais do rodapé (Definições > Redes Sociais), se ainda não houver nenhuma. */
  if (seed.escritorio.linkedin && (await payload.count({ collection: 'redes-sociais', overrideAccess: true })).totalDocs === 0) {
    await payload.create({
      collection: 'redes-sociais',
      data: { nome: 'LinkedIn', endereco: seed.escritorio.linkedin, rede: 'linkedin', ordem: 10 },
      overrideAccess: true,
    })
    log('redes sociais: LinkedIn')
  }

  /* Primeiro sócio (conta Microsoft 365 indicada no .env.local) */
  const socioEmail = process.env.SEED_SOCIO_EMAIL?.trim().toLowerCase()
  if (socioEmail) {
    if (!(await findOne(payload, 'users', 'email', socioEmail))) {
      await payload.create({
        collection: 'users',
        data: {
          nome: process.env.SEED_SOCIO_NOME?.trim() || socioEmail,
          email: socioEmail,
          perfil: 'socio',
          tipo: 'interno',
          organizacao: org.id,
          ativo: true,
        },
        overrideAccess: true,
      })
      log(`sócio criado: ${socioEmail} (entra com a conta Microsoft)`)
    }
  } else {
    log('SEED_SOCIO_EMAIL vazio: nenhum sócio real criado.')
  }

  /* Contas de teste, só em desenvolvimento com login local ativo */
  if (env.allowLocalLogin && !env.isProduction) {
    const password = process.env.SEED_DEV_PASSWORD || randomBytes(12).toString('base64url')
    const contas = [
      { email: 'admin.teste@exemplo.local', nome: 'Administrador (teste)', perfil: 'admin' as const },
      { email: 'socio.teste@exemplo.local', nome: 'Sócio (teste)', perfil: 'socio' as const },
      { email: 'advogado.teste@exemplo.local', nome: 'Advogado (teste)', perfil: 'advogado' as const, advogado: advogadoIds['rui-costa'] },
      { email: 'assistente.teste@exemplo.local', nome: 'Assistente (teste)', perfil: 'assistente' as const },
    ]
    for (const c of contas) {
      const ex = await findOne(payload, 'users', 'email', c.email)
      const data = { ...c, tipo: 'interno' as const, organizacao: org.id, ativo: true, password }
      if (ex) await payload.update({ collection: 'users', id: ex.id, data, overrideAccess: true })
      else await payload.create({ collection: 'users', data, overrideAccess: true })
    }
    log(`contas de teste (só desenvolvimento): ${contas.map((c) => c.email).join(', ')}`)
    log(`palavra-passe das contas de teste: ${password}`)
  }

  log('concluído')
  process.exit(0)
}

// "payload run" termina quando o módulo acaba de carregar: é preciso await no topo.
try {
  await run()
} catch (e) {
  console.error(e)
  process.exit(1)
}
