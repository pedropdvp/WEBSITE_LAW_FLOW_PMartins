/**
 * Atualiza o esquema quando campos passam a ser traduzíveis (localized: true),
 * sem perder o que já está gravado.
 *
 * O Payload muda a coluna da tabela principal para a tabela `<tabela>_locales`:
 * a coluna antiga é apagada e a nova nasce vazia. Este script:
 *   1. lista as instruções SQL e as colunas que mudam de sítio (ensaio, sem argumentos);
 *   2. com --aplicar, guarda os valores atuais em backups/localizacao-<data>.json,
 *      aplica o esquema e repõe esses valores como português (_locale = 'pt');
 *   3. com --repor <ficheiro.json>, só repõe a partir de uma cópia anterior.
 *
 * Recusa aplicar se o esquema apagar alguma coluna ou tabela que não seja uma
 * destas mudanças (aí, usar scripts/esquema-bd.ts e rever à mão).
 *
 * Uso (o .env fica fora do repositório; local: .env.local; Neon: ver docs/PLANO-IDIOMAS-EN-FR-ES.md):
 *   pnpm exec tsx --env-file=<ficheiro .env> --tsconfig tsconfig.json scripts/migrar-localizacao.ts [--aplicar | --repor <ficheiro>]
 */
import fs from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'

import config from '../src/payload.config'

// O Payload não mexe no esquema ao ligar (db-postgres/connect.js): é este script que o faz, com a cópia dos valores.
process.env.PAYLOAD_MIGRATING = 'true'

type Mudanca = { tabela: string; coluna: string }
type Copia = Mudanca & { linhas: { id: string | number; valor: unknown }[] }
type Adaptador = {
  schema: unknown
  drizzle: unknown
  schemaName?: string
  tablesFilter?: string[]
  extensions?: { postgis?: boolean }
  pool: { query: (sql: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }> }
  requireDrizzleKit: () => {
    pushSchema: (...args: unknown[]) => Promise<{ apply: () => Promise<void>; hasDataLoss: boolean; warnings: string[]; statementsToExecute: string[] }>
  }
}

const aplicar = process.argv.includes('--aplicar')
const iRepor = process.argv.indexOf('--repor')
const ficheiroRepor = iRepor > -1 ? process.argv[iRepor + 1] : undefined

const payload = await getPayload({ config })
const db = payload.db as unknown as Adaptador
const q = (s: string) => `"${s.replace(/"/g, '""')}"`

/** Grava os valores como PT na tabela de traduções (cria a linha da tradução se ainda não existir). */
async function repor(copias: Copia[]) {
  for (const c of copias) {
    const destino = `${c.tabela}_locales`
    const existe = await db.pool.query(
      'select 1 from information_schema.columns where table_name = $1 and column_name = $2',
      [destino, c.coluna],
    )
    if (!existe.rows.length) {
      console.log(`  ! ${destino}.${c.coluna} não existe: ${c.linhas.length} valores por repor (ficam na cópia).`)
      continue
    }
    for (const l of c.linhas) {
      await db.pool.query(
        `insert into ${q(destino)} (${q(c.coluna)}, "_locale", "_parent_id") values ($1, 'pt', $2)
         on conflict ("_locale", "_parent_id") do update set ${q(c.coluna)} = excluded.${q(c.coluna)}`,
        [l.valor, l.id],
      )
    }
    console.log(`  ✓ ${destino}.${c.coluna}: ${c.linhas.length} valores repostos em PT`)
  }
}

if (ficheiroRepor) {
  const copias = JSON.parse(fs.readFileSync(ficheiroRepor, 'utf-8')) as Copia[]
  console.log(`A repor a partir de ${ficheiroRepor}:`)
  await repor(copias)
  process.exit(0)
}

const { pushSchema } = db.requireDrizzleKit()
const r = await pushSchema(db.schema, db.drizzle, db.schemaName ? [db.schemaName] : undefined, db.tablesFilter, db.extensions?.postgis ? ['postgis'] : undefined)
const sql = r.statementsToExecute.map((s) => s.trim())

console.log(`\n${sql.length} instruções SQL:\n`)
for (const s of sql) console.log(`${s};\n`)
if (r.warnings.length) console.log(`AVISOS:\n${r.warnings.join('\n')}\n`)

// Colunas apagadas: cada uma tem de reaparecer na tabela _locales correspondente.
const apagadas: Mudanca[] = [...sql.join('\n').matchAll(/ALTER TABLE "([^"]+)" DROP COLUMN (?:IF EXISTS )?"([^"]+)"/g)].map((m) => ({
  tabela: m[1],
  coluna: m[2],
}))
const vaiExistir = (m: Mudanca) => sql.some((s) => s.includes(`"${m.tabela}_locales"`) && s.includes(`"${m.coluna}"`))
const mudancas = apagadas.filter(vaiExistir)
const outras = apagadas.filter((m) => !vaiExistir(m))
const tabelasApagadas = sql.filter((s) => /^DROP TABLE/i.test(s))

// Listas de opções (select hasMany) que passam a ser por língua: a tabela ganha «locale» NOT NULL,
// que falha com linhas já gravadas. Guardam-se, apagam-se e voltam depois como português.
const listasPorLingua = [...sql.join('\n').matchAll(/ALTER TABLE "([^"]+)" ADD COLUMN "locale" "_locales" NOT NULL/g)].map((m) => m[1])
if (listasPorLingua.length) console.log(`Listas de opções que passam a ser por língua: ${listasPorLingua.join(', ')}\n`)

console.log(`Colunas que passam a traduzíveis (${mudancas.length}):`)
for (const m of mudancas) console.log(`  ${m.tabela}.${m.coluna} → ${m.tabela}_locales.${m.coluna}`)

if (outras.length || tabelasApagadas.length) {
  console.log('\nNada aplicado: o esquema apaga colunas ou tabelas que não são mudanças para traduções:')
  for (const m of outras) console.log(`  ${m.tabela}.${m.coluna}`)
  for (const s of tabelasApagadas) console.log(`  ${s}`)
  process.exit(1)
}

if (!aplicar) {
  console.log('\nEnsaio: nada foi alterado. Para aplicar, repita com --aplicar.')
  process.exit(0)
}
if (!sql.length) {
  console.log('\nO esquema já está atualizado.')
  process.exit(0)
}

// 1. Cópia dos valores atuais.
const copias: Copia[] = []
for (const m of mudancas) {
  const res = await db.pool.query(`select "id", ${q(m.coluna)} as "valor" from ${q(m.tabela)} where ${q(m.coluna)} is not null`)
  copias.push({ ...m, linhas: res.rows.map((l) => ({ id: l.id as string | number, valor: l.valor })) })
}
const pasta = path.resolve(process.cwd(), '..', 'backups')
fs.mkdirSync(pasta, { recursive: true })
const ficheiro = path.join(pasta, `localizacao-${new Date().toISOString().replace(/[:.]/g, '-')}.json`)
const listas: { tabela: string; linhas: Record<string, unknown>[] }[] = []
for (const t of listasPorLingua) listas.push({ tabela: t, linhas: (await db.pool.query(`select * from ${q(t)}`)).rows })
fs.writeFileSync(ficheiro, JSON.stringify(copias, null, 2))
if (listas.length) fs.writeFileSync(ficheiro.replace(/\.json$/, '-listas.json'), JSON.stringify(listas, null, 2))
console.log(`\nCópia dos valores: ${ficheiro} (${copias.reduce((n, c) => n + c.linhas.length, 0)} valores; ${listas.reduce((n, l) => n + l.linhas.length, 0)} linhas de listas)`)
for (const l of listas) await db.pool.query(`delete from ${q(l.tabela)}`)

// 2. Esquema.
await r.apply()
console.log('Esquema atualizado.')

// 3. Valores de volta, como português.
await repor(copias)
// Nas outras línguas, as colunas novas ficam vazias (seguem o PT), mesmo que a coluna tenha DEFAULT.
for (const m of mudancas) {
  const destino = `${m.tabela}_locales`
  const res = await db.pool.query(`update ${q(destino)} set ${q(m.coluna)} = null where "_locale" <> 'pt' and ${q(m.coluna)} is not null`)
  const n = (res as unknown as { rowCount?: number }).rowCount ?? 0
  if (n) console.log(`  ✓ ${destino}.${m.coluna}: ${n} valores por omissão apagados nas outras línguas (seguem o PT)`)
}
// Listas de opções: as linhas de antes, como português.
for (const l of listas) {
  for (const linha of l.linhas) {
    const cols = Object.keys(linha).filter((k) => k !== 'locale')
    await db.pool.query(
      `insert into ${q(l.tabela)} (${[...cols, 'locale'].map(q).join(', ')}) values (${cols.map((_, i) => `$${i + 1}`).join(', ')}, 'pt')`,
      cols.map((k) => linha[k]),
    )
  }
  console.log(`  ✓ ${l.tabela}: ${l.linhas.length} linhas repostas em PT`)
}
console.log('\nConcluído.')
process.exit(0)
