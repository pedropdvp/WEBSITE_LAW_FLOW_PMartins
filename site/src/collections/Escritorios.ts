import type { CollectionConfig } from 'payload'

import { socioOnly, visibleOrStaff } from '@/access/roles'
import { slugField, soImagens, visivelField } from '@/fields/common'
import { copiadoDoPT, traducoesSeguemPT, traduzirIguais } from '@/fields/localizacao'

/** Escritórios: uma alteração atualiza rodapé, Contactos e dados estruturados. */
export const Escritorios: CollectionConfig = {
  slug: 'escritorios',
  labels: { singular: 'Escritório', plural: 'Escritórios' },
  admin: { group: 'Definições', useAsTitle: 'nome', defaultColumns: ['nome', 'visivel', 'morada', 'telefone'] },
  versions: { maxPerDoc: 30 },
  hooks: { afterChange: [traducoesSeguemPT('escritorios', ['horario'])] },
  access: { read: visibleOrStaff, create: socioOnly, update: socioOnly, delete: socioOnly },
  fields: [
    visivelField,
    // Traduzível («Lisboa» / «Lisbon»).
    { name: 'nome', type: 'text', required: true, localized: true },
    // Por língua, com cópia do português (pedido de 27-11-2026), como os contactos abaixo.
    slugField('nome', { traduzivel: true }),
    // Contactos por língua (pedido de 26-11-2026): vazios numa língua, o site usa os do PT
    // («Copiar do português» preenche-os); alterados, valem só nessa língua (copiadoDoPT).
    copiadoDoPT({ name: 'morada', type: 'text', required: true }),
    copiadoDoPT({ name: 'cidade', type: 'text', required: true }),
    copiadoDoPT({
      name: 'codigoPostal',
      label: 'Código postal',
      type: 'text',
      admin: { description: 'Vazio nesta língua: usa o valor em português. Se o alterar aqui, fica específico desta língua.' },
    }),
    {
      type: 'row',
      fields: [
        copiadoDoPT({ name: 'telefone', type: 'text' }),
        copiadoDoPT({ name: 'telefoneAlternativo', label: 'Segundo telefone', type: 'text' }),
        copiadoDoPT({ name: 'whatsapp', label: 'WhatsApp', type: 'text' }),
        copiadoDoPT({ name: 'email', type: 'email' }),
      ],
    },
    traduzirIguais({
      name: 'horario',
      label: 'Horário',
      type: 'text',
      localized: true,
      admin: {
        description:
          'Segue o português: se o horário em português mudar, as traduções antigas apagam-se e o site mostra o português até nova tradução. «Copiar do português» copia-o e «Traduzir automaticamente» traduz o texto atual.',
      },
    }),
    {
      name: 'rotuloAtendimento',
      label: 'Como aparece no Assistente e no Agendamento',
      type: 'text',
      localized: true,
      maxLength: 60,
      admin: { description: 'Resposta a «Prefere ser atendido…», ex.: «No Porto». Vazio: «Em» e o nome (ex.: «Em Lisboa»).' },
    },
    copiadoDoPT({ name: 'fotografia', type: 'upload', relationTo: 'media', filterOptions: soImagens }),
  ],
}
