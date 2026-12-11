/**
 * Atualiza o esquema de uma base de dados de produção ou pré-produção, onde o
 * Payload não o faz sozinho (push desligado em produção).
 *
 * Sem argumentos, só mostra as instruções SQL que seriam aplicadas (ensaio).
 * Com --aplicar, aplica-as, mas só se o Drizzle não avisar de perda de dados
 * nem pedir confirmações (nesse caso, nada é feito e o aviso aparece).
 *
 * Uso (o ficheiro .env com DATABASE_URL e PAYLOAD_SECRET fica fora do repositório):
 *   pnpm exec cross-env NODE_ENV=production tsx --env-file=<ficheiro .env> --tsconfig tsconfig.json scripts/esquema-bd.ts [--aplicar]
 */
import { getPayload } from 'payload'

import config from '../src/payload.config'

if (process.env.NODE_ENV !== 'production') {
  console.error('Corra com NODE_ENV=production: senão o Payload altera o esquema logo ao ligar.')
  process.exit(1)
}

const aplicar = process.argv.includes('--aplicar')
const payload = await getPayload({ config })
type Adaptador = {
  schema: unknown
  drizzle: unknown
  schemaName?: string
  tablesFilter?: string[]
  extensions?: { postgis?: boolean }
  requireDrizzleKit: () => {
    pushSchema: (...args: unknown[]) => Promise<{ apply: () => Promise<void>; hasDataLoss: boolean; warnings: string[]; statementsToExecute: string[] }>
  }
}
const db = payload.db as unknown as Adaptador
const { pushSchema } = db.requireDrizzleKit()
const r = await pushSchema(db.schema, db.drizzle, db.schemaName ? [db.schemaName] : undefined, db.tablesFilter, db.extensions?.postgis ? ['postgis'] : undefined)

console.log(`\n${r.statementsToExecute.length} instruções SQL:\n`)
for (const s of r.statementsToExecute) console.log(`${s.trim()};\n`)
if (r.warnings.length) console.log(`AVISOS:\n${r.warnings.join('\n')}\n`)
if (r.hasDataLoss) console.log('PERDA DE DADOS POSSÍVEL.\n')

if (aplicar) {
  if (r.warnings.length || r.hasDataLoss) {
    console.log('Nada aplicado: há avisos. Reveja as instruções e aplique-as à mão.')
  } else if (!r.statementsToExecute.length) {
    console.log('O esquema já está atualizado.')
  } else {
    await r.apply()
    console.log('Esquema atualizado.')
  }
} else {
  console.log('Ensaio: nada foi alterado. Para aplicar, repita com --aplicar.')
}
process.exit(0)
