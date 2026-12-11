import type { GlobalAfterChangeHook, GlobalBeforeChangeHook, GlobalConfig } from 'payload'

import { PLATAFORMA_SLUG } from '@/access/modulos'
import { adminOnly } from '@/access/roles'
import { esquecerLawflowEscritorio, normalizarEscritorio } from '@/auth/lawflow-escritorio'
import { caixa } from '@/fields/common'
import { auditGlobalChange } from '@/hooks/audit'
import { LIMITE_MENU_TOPO_INICIAL, MODULOS, PLANOS, type Plano, predefinicaoDoPlano } from '@/lib/modulos'

/** Escolher outro plano repõe o limite e os interruptores desse plano; depois ajustam-se um a um. */
const aplicarPlano: GlobalBeforeChangeHook = ({ data, originalDoc }) => {
  const plano = data.plano as Plano | undefined
  if (!plano || plano === originalDoc?.plano) return data
  const p = predefinicaoDoPlano(plano)
  return { ...data, limiteMenuTopo: p.limiteMenuTopo, modulos: p.modulos }
}

/**
 * O identificador do escritório guarda-se limpo (minúsculas, sem espaços); vazio fica sem ligação.
 * Um valor inválido fica como veio, para a validação do campo o recusar (este hook corre antes dela),
 * e um pedido sem o campo não mexe na ligação.
 */
const limparEscritorio: GlobalBeforeChangeHook = ({ data }) => {
  const valor = data.lawflowEscritorio
  if (valor === undefined) return data
  return { ...data, lawflowEscritorio: valor ? (normalizarEscritorio(valor) ?? valor) : null }
}

/** Mudar a ligação vale já no pedido seguinte (auth/lawflow-escritorio.ts guarda-a 15 s). */
const aplicarLigacao: GlobalAfterChangeHook = ({ doc }) => {
  esquecerLawflowEscritorio()
  return doc
}

/**
 * Plano e funcionalidades do cliente (pedido de 05-11-2026). Só o
 * Administrador da plataforma vê e altera este painel. Por defeito o cliente
 * tem o plano Básico: tudo desligado e nenhum acesso ao back-office.
 */
export const Plataforma: GlobalConfig = {
  slug: PLATAFORMA_SLUG,
  label: 'Plano e funcionalidades',
  admin: {
    group: 'Plataforma',
    description:
      'Só o Administrador da plataforma vê este painel. Uma funcionalidade ligada aqui fica disponível para o cliente, mas cada pessoa só a usa depois de o Administrador lha atribuir em Administração > Utilizadores > Acessos.',
  },
  access: { read: adminOnly, update: adminOnly, readVersions: adminOnly },
  versions: { max: 30 },
  hooks: { beforeChange: [aplicarPlano, limparEscritorio], afterChange: [auditGlobalChange, aplicarLigacao] },
  fields: [
    // Retângulo (pedido de 11-11-2026).
    caixa([
      {
        name: 'plano',
        type: 'select',
        required: true,
        defaultValue: 'basico',
        options: PLANOS.map((p) => ({ label: p.rotulo, value: p.valor })),
        admin: {
          description: 'Ao gravar outro plano, o limite do menu e os interruptores passam para os desse plano. Depois pode ajustá-los um a um e gravar de novo.',
        },
      },
      {
        name: 'limiteMenuTopo',
        label: 'Máximo de entradas no menu do topo',
        type: 'number',
        required: true,
        defaultValue: LIMITE_MENU_TOPO_INICIAL,
        min: 1,
        max: 50,
        admin: {
          description:
            'Vale para os utilizadores do cliente. O Administrador não tem limite; em Utilizadores pode autorizar uma pessoa (por exemplo, um Sócio) a passar este limite.',
        },
      },
    ], { label: 'Plano' }),
    {
      name: 'modulos',
      label: 'Funcionalidades ligadas para o cliente',
      type: 'group',
      admin: {
        description: 'Desligada, a funcionalidade sai do back-office de todos (menos do Administrador) e, quando tem parte pública, também do site.',
      },
      fields: MODULOS.map((m) => ({
        name: m.chave,
        label: m.rotulo,
        type: 'checkbox' as const,
        defaultValue: false,
        ...('site' in m ? { admin: { description: `No site: ${m.site}.` } } : {}),
      })),
    },
    // Plano CRM/ERP, fase 4: o escritório do LexVision a que este website pertence.
    caixa([
      {
        name: 'lawflowEscritorio',
        label: 'Escritório no LawFlow',
        type: 'text',
        validate: (valor: unknown) =>
          !valor || normalizarEscritorio(valor) ? true : 'Cole o identificador do escritório (36 caracteres) que aparece no LawFlow, em Escritórios (Plataforma) > Visualizar.',
        admin: {
          description:
            'O identificador do escritório no LexVision (LawFlow > Administração > Escritórios (Plataforma) > Visualizar > Copiar). Com ele, o «Entrar com LawFlow» fica disponível e os menus CRM e ERP mostram as funcionalidades de cada pessoa nesse escritório. Vazio: sem login LawFlow nem menus CRM e ERP. Mudar o escritório termina, no minuto seguinte, as sessões de quem não for membro do novo.',
        },
      },
      // Fase 6: o que está configurado, só de leitura (nunca os valores).
      { name: 'estadoLawflow', type: 'ui', admin: { components: { Field: '@/components/admin/EstadoLawflow#EstadoLawflow' } } },
    ], { label: 'CRM e ERP (LawFlow)' }),
    { name: 'notas', label: 'Notas internas', type: 'textarea' },
  ],
}
