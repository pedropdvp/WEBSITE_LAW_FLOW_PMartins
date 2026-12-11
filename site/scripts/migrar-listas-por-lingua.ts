/**
 * Atualiza o esquema quando listas ou blocos inteiros passam a ser por língua
 * (listaPorLingua em src/fields/localizacao.ts), sem perder o que está gravado.
 *
 * O Payload muda cada tabela da lista (e as listas dentro dela) para ter a coluna
 * `_locale`, e apaga a tabela `<tabela>_locales` com os textos por língua. Este script:
 *   1. lista as instruções SQL e as tabelas que mudam (ensaio, sem argumentos);
 *   2. com --aplicar, guarda as linhas atuais em backups/listas-<data>.json, aplica o
 *      esquema e reconstrói as listas, numa transação:
 *      - português: as linhas de sempre (os mesmos ids), com os textos em PT;
 *      - cada outra língua que já tinha alguma coisa traduzida nessa lista: uma cópia
 *        das linhas, com os textos (e imagens) dessa língua e os do PT onde não os tinha,
 *        para o site ficar como estava;
 *      - as línguas sem nada traduzido ficam vazias: o site mostra a lista do PT;
 *   3. com --repor <ficheiro.json>, só reconstrói a partir de uma cópia anterior
 *      (o esquema já tem de estar atualizado).
 *
 * Recusa aplicar se o esquema fizer outra coisa além disto (aí, rever à mão).
 *
 * Uso (o .env fica fora do repositório; local: .env.local; Neon: ver docs/PLANO-IDIOMAS-EN-FR-ES.md):
 *   pnpm exec tsx --env-file=<ficheiro .env> --tsconfig tsconfig.json scripts/migrar-listas-por-lingua.ts [--aplicar | --repor <ficheiro>]
 */
import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'

import config from '../src/payload.config'

process.env.PAYLOAD_MIGRATING = 'true'

type Linha = Record<string, unknown>
type Cliente = { query: (sql: string, params?: unknown[]) => Promise<{ rows: Linha[] }>; release: () => void }
type Adaptador = {
  schema: unknown
  drizzle: unknown
  schemaName?: string
  tablesFilter?: string[]
  extensions?: { postgis?: boolean }
  pool: { query: (sql: string, params?: unknown[]) => Promise<{ rows: Linha[] }>; connect: () => Promise<Cliente> }
  requireDrizzleKit: () => {
    pushSchema: (...args: unknown[]) => Promise<{ apply: () => Promise<void>; warnings: string[]; statementsToExecute: string[] }>
  }
}

/** Uma tabela de lista: as linhas e os textos por língua de antes. */
type Tabela = {
  nome: string
  pai: string
  /** Colunas da tabela antes da mudança (sem `_locale`). */
  colunas: string[]
  /** id inteiro (tabelas das versões) ou texto (o Payload gera-o). */
  idInteiro: boolean
  temUuid: boolean
  /** Colunas que estavam em `<nome>_locales`. */
  traduziveis: string[]
  linhas: Linha[]
  /** `<nome>_locales`: _parent_id → língua → valores. */
  porLingua: Record<string, Record<string, Linha>>
}

const LINGUA_PT = 'pt'
const aplicar = process.argv.includes('--aplicar')
const iRepor = process.argv.indexOf('--repor')
const ficheiroRepor = iRepor > -1 ? process.argv[iRepor + 1] : undefined

const payload = await getPayload({ config })
const db = payload.db as unknown as Adaptador
const q = (s: string) => `"${s.replace(/"/g, '""')}"`
const vazio = (v: unknown) => v === null || v === undefined || v === ''

async function colunasDe(t: string): Promise<{ nome: string; tipo: string }[]> {
  const r = await db.pool.query(
    `select column_name as nome, data_type as tipo from information_schema.columns where table_schema = 'public' and table_name = $1 order by ordinal_position`,
    [t],
  )
  return r.rows as { nome: string; tipo: string }[]
}

async function paiDe(t: string): Promise<string> {
  const r = await db.pool.query(
    `select ccu.table_name as pai
       from information_schema.table_constraints tc
       join information_schema.key_column_usage kcu on kcu.constraint_name = tc.constraint_name and kcu.table_name = tc.table_name
       join information_schema.constraint_column_usage ccu on ccu.constraint_name = tc.constraint_name
      where tc.table_name = $1 and tc.constraint_type = 'FOREIGN KEY' and kcu.column_name = '_parent_id'`,
    [t],
  )
  const pai = r.rows[0]?.pai
  if (typeof pai !== 'string') throw new Error(`Sem chave _parent_id em ${t}.`)
  return pai
}

/** Lê o estado atual das tabelas que vão mudar. */
async function lerTabelas(nomes: string[]): Promise<Tabela[]> {
  const out: Tabela[] = []
  for (const nome of nomes) {
    const cols = await colunasDe(nome)
    const loc = await colunasDe(`${nome}_locales`)
    const traduziveis = loc.map((c) => c.nome).filter((c) => !['id', '_locale', '_parent_id'].includes(c))
    const linhas = (await db.pool.query(`select * from ${q(nome)} order by "_parent_id", "_order"`)).rows
    const porLingua: Tabela['porLingua'] = {}
    if (loc.length) {
      for (const l of (await db.pool.query(`select * from ${q(`${nome}_locales`)}`)).rows) {
        const pai = String(l._parent_id)
        ;(porLingua[pai] ??= {})[String(l._locale)] = l
      }
    }
    out.push({
      nome,
      pai: await paiDe(nome),
      colunas: cols.map((c) => c.nome).filter((c) => c !== '_locale'),
      idInteiro: cols.find((c) => c.nome === 'id')?.tipo === 'integer',
      temUuid: cols.some((c) => c.nome === '_uuid'),
      traduziveis,
      linhas,
      porLingua,
    })
  }
  return out
}

/** Reconstrói as listas a partir do estado de antes (ver o cabeçalho). */
async function reconstruir(tabelas: Tabela[]) {
  const porNome = new Map(tabelas.map((t) => [t.nome, t]))
  const raizes = tabelas.filter((t) => !porNome.has(t.pai))
  const filhas = (t: Tabela) => tabelas.filter((f) => f.pai === t.nome)
  // id antigo (texto ou _uuid) + língua → id novo, o mesmo nas fichas e nas versões.
  const novosIds = new Map<string, string>()
  const idNovo = (antigo: unknown, lingua: string) => {
    const k = `${String(antigo)}|${lingua}`
    if (!novosIds.has(k)) novosIds.set(k, randomBytes(12).toString('hex'))
    return novosIds.get(k) as string
  }

  /** Línguas com alguma coisa traduzida nas linhas (e nas listas dentro delas). */
  const linguasCom = (t: Tabela, linhas: Linha[], acc: Set<string>) => {
    for (const l of linhas) {
      for (const [lingua, vals] of Object.entries(t.porLingua[String(l.id)] ?? {})) {
        if (t.traduziveis.some((c) => !vazio(vals[c]))) acc.add(lingua)
      }
      for (const f of filhas(t)) linguasCom(f, f.linhas.filter((x) => String(x._parent_id) === String(l.id)), acc)
    }
    return acc
  }

  const cliente = await db.pool.connect()
  const contagem: Record<string, number> = {}
  try {
    await cliente.query('begin')
    const inserir = async (t: Tabela, l: Linha, lingua: string, paiNovo: unknown): Promise<unknown> => {
      const vals: Record<string, unknown> = {}
      for (const c of t.colunas) if (!t.traduziveis.includes(c)) vals[c] = l[c]
      const doPT = t.porLingua[String(l.id)]?.[LINGUA_PT] ?? {}
      const daLingua = t.porLingua[String(l.id)]?.[lingua] ?? {}
      for (const c of t.traduziveis) vals[c] = vazio(daLingua[c]) ? (doPT[c] ?? null) : daLingua[c]
      vals._locale = lingua
      vals._parent_id = paiNovo
      if (lingua !== LINGUA_PT) {
        if (t.idInteiro) delete vals.id
        else vals.id = idNovo(l.id, lingua)
        if (t.temUuid && l._uuid) vals._uuid = idNovo(l._uuid, lingua)
      }
      const cols = Object.keys(vals)
      const r = await cliente.query(
        `insert into ${q(t.nome)} (${cols.map(q).join(', ')}) values (${cols.map((_, i) => `$${i + 1}`).join(', ')}) returning "id"`,
        cols.map((c) => vals[c]),
      )
      contagem[t.nome] = (contagem[t.nome] ?? 0) + 1
      return r.rows[0]?.id
    }
    const copiarLinhas = async (t: Tabela, linhas: Linha[], lingua: string, paiNovo: (l: Linha) => unknown) => {
      for (const l of linhas) {
        const id = await inserir(t, l, lingua, paiNovo(l))
        for (const f of filhas(t)) await copiarLinhas(f, f.linhas.filter((x) => String(x._parent_id) === String(l.id)), lingua, () => id)
      }
    }
    // Uma lista é a de uma ficha (ou versão) num campo: nos blocos, as linhas estão em várias
    // tabelas (uma por tipo de bloco) com o mesmo `_path`. As línguas decidem-se para a lista
    // inteira: com um só bloco traduzido, a cópia nessa língua leva todos os blocos.
    const listas = new Map<string, { tabela: Tabela; linhas: Linha[] }[]>()
    for (const r of raizes) {
      for (const l of r.linhas) {
        const chave = `${r.pai}|${String(l._parent_id)}|${typeof l._path === 'string' ? l._path : r.nome}`
        const grupo = listas.get(chave) ?? listas.set(chave, []).get(chave)!
        let daTabela = grupo.find((g) => g.tabela === r)
        if (!daTabela) grupo.push((daTabela = { tabela: r, linhas: [] }))
        daTabela.linhas.push(l)
      }
    }
    for (const grupo of listas.values()) {
      const linguas = new Set([LINGUA_PT])
      for (const g of grupo) linguasCom(g.tabela, g.linhas, linguas)
      for (const lingua of [LINGUA_PT, ...[...linguas].filter((x) => x !== LINGUA_PT).sort()]) {
        for (const g of grupo) await copiarLinhas(g.tabela, g.linhas, lingua, (l) => l._parent_id)
      }
    }
    await cliente.query('commit')
  } catch (e) {
    await cliente.query('rollback')
    throw e
  } finally {
    cliente.release()
  }
  for (const t of tabelas) console.log(`  ✓ ${t.nome}: ${t.linhas.length} linhas antes, ${contagem[t.nome] ?? 0} depois (PT e línguas com tradução)`)
}

if (ficheiroRepor) {
  const tabelas = JSON.parse(fs.readFileSync(ficheiroRepor, 'utf-8')) as Tabela[]
  console.log(`A reconstruir a partir de ${ficheiroRepor}:`)
  for (const t of tabelas) await db.pool.query(`delete from ${q(t.nome)}`)
  await reconstruir(tabelas)
  process.exit(0)
}

const { pushSchema } = db.requireDrizzleKit()
const r = await pushSchema(db.schema, db.drizzle, db.schemaName ? [db.schemaName] : undefined, db.tablesFilter, db.extensions?.postgis ? ['postgis'] : undefined)
const sql = r.statementsToExecute.map((s) => s.trim())
console.log(`\n${sql.length} instruções SQL:\n`)
for (const s of sql) console.log(`${s};\n`)
if (r.warnings.length) console.log(`AVISOS:\n${r.warnings.join('\n')}\n`)

const todas = sql.join('\n')
const ganham = [...todas.matchAll(/ALTER TABLE "([^"]+)" ADD COLUMN "_locale" "_locales" NOT NULL/g)].map((m) => m[1])
const tabelasApagadas = [...todas.matchAll(/DROP TABLE (?:IF EXISTS )?"([^"]+)"/g)].map((m) => m[1])
const colunasApagadas = [...todas.matchAll(/ALTER TABLE "([^"]+)" DROP COLUMN (?:IF EXISTS )?"([^"]+)"/g)].map((m) => `${m[1]}.${m[2]}`)
const criadas = [...todas.matchAll(/CREATE TABLE (?:IF NOT EXISTS )?"([^"]+)"/g)].map((m) => m[1])
const inesperadas = tabelasApagadas.filter((t) => !ganham.some((g) => t === `${g}_locales`))

console.log(`Listas que passam a ser por língua (${ganham.length}):`)
for (const t of ganham) console.log(`  ${t}${tabelasApagadas.includes(`${t}_locales`) ? ` (textos de ${t}_locales passam para a própria tabela)` : ''}`)

if (inesperadas.length || colunasApagadas.length || criadas.length) {
  console.log('\nNada aplicado: o esquema faz mais do que pôr listas por língua:')
  for (const t of inesperadas) console.log(`  apaga a tabela ${t}`)
  for (const c of colunasApagadas) console.log(`  apaga a coluna ${c}`)
  for (const t of criadas) console.log(`  cria a tabela ${t}`)
  process.exit(1)
}
if (!aplicar) {
  console.log('\nEnsaio: nada foi alterado. Para aplicar, repita com --aplicar.')
  process.exit(0)
}
if (!ganham.length) {
  console.log('\nNão há listas por mudar.')
  process.exit(0)
}

// 1. Cópia das linhas atuais.
const tabelas = await lerTabelas(ganham)
const pasta = path.resolve(process.cwd(), '..', 'backups')
fs.mkdirSync(pasta, { recursive: true })
const ficheiro = path.join(pasta, `listas-${new Date().toISOString().replace(/[:.]/g, '-')}.json`)
fs.writeFileSync(ficheiro, JSON.stringify(tabelas, null, 2))
console.log(`\nCópia das linhas: ${ficheiro} (${tabelas.reduce((n, t) => n + t.linhas.length, 0)} linhas)`)

// 2. Esquema (sem linhas nas tabelas: a coluna _locale nova é obrigatória). As filhas primeiro.
for (const t of [...tabelas].reverse()) await db.pool.query(`delete from ${q(t.nome)}`)
await r.apply()
console.log('Esquema atualizado.')

// 3. Linhas de volta, por língua.
await reconstruir(tabelas)
console.log(`\nConcluído. Se alguma coisa correr mal: --repor ${ficheiro}`)
process.exit(0)
