import type { GlobalConfig } from 'payload'

import { anyone, socioOnly } from '@/access/roles'
import { caixa } from '@/fields/common'
import { auditGlobalChange } from '@/hooks/audit'

/**
 * Interruptores por língua. PT está sempre ativo. Uma língua inativa aparece a
 * cinza no seletor ("Brevemente") e fica fora do sitemap e do índice.
 */
export const Idiomas: GlobalConfig = {
  slug: 'idiomas',
  label: 'Idiomas',
  admin: { group: 'Definições' },
  versions: { max: 30 },
  access: { read: anyone, update: socioOnly },
  hooks: { afterChange: [auditGlobalChange] },
  fields: [
    // Retângulo (pedido de 11-11-2026).
    caixa([
      {
        name: 'pt',
        label: 'Português (PT)',
        type: 'checkbox',
        defaultValue: true,
        admin: { readOnly: true, description: 'Língua principal, sempre ativa.' },
      },
      { name: 'en', label: 'Inglês (EN)', type: 'checkbox', defaultValue: false },
      { name: 'fr', label: 'Francês (FR)', type: 'checkbox', defaultValue: false },
      { name: 'es', label: 'Espanhol (ES)', type: 'checkbox', defaultValue: false },
      { name: 'zh', label: 'Chinês (CHI)', type: 'checkbox', defaultValue: false },
      {
        name: 'variantChines',
        label: 'Variante do chinês',
        type: 'select',
        options: [
          { label: 'Simplificado (zh-Hans), China continental', value: 'zh-Hans' },
          { label: 'Tradicional (zh-Hant), Macau', value: 'zh-Hant' },
        ],
        admin: { description: 'Decisão em aberto no plano.' },
      },
    ], { label: 'Definições - Idiomas' }),
  ],
}
