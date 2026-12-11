'use server'

import { writeAudit } from '@/hooks/audit'
import { PERIODOS } from '@/lib/agendamentos'
import { fmt, TEXTOS } from '@/i18n/site'
import { textoConsentimento } from '@/lib/consentimento'
import { getDadosAssistente } from '@/lib/dados-assistente'
import { env } from '@/lib/env'
import { criarLimite, ipDoPedido } from '@/lib/limite-envios'
import { emailPreAgendamento, validarPreAgendamento, type EstadoPreAgendamento } from '@/lib/pre-agendamento'
import { chaveDoPedido, enviarPedidoLawflow, intakeConfigurado } from '@/lib/lawflow-intake'
import { linguaAtual } from '@/lib/lingua'
import { getCMS, getNomeEscritorio, getPagina, getTextos, linksEm } from '@/lib/site-data'

/** Até 3 pedidos em 10 minutos por endereço IP. */
const excedeuLimite = criarLimite(3, 10 * 60 * 1000)


/**
 * Pré-agendamento: grava em Menus > Agendamentos um pedido sem data (estado
 * «Pré-agendamento»), com as respostas ao Assistente, as preferências e os
 * dados de contacto. Com advogado escolhido, fica a cargo da conta dele; sem
 * advogado, vê-o o Sócio, que o atribui. O escritório recebe um aviso por
 * email só com a ligação ao back-office.
 *
 * Site → CRM (plano CRM/ERP, fase 5, decisão C): com a chave do LawFlow, o pedido completo
 * vai primeiro para o LawFlow como Potencial Cliente e o back-office guarda só o necessário
 * para marcar (sem o tema, a contraparte nem o NIF). Se o LawFlow não responder, fica tudo
 * no back-office, como antes.
 */
export async function enviarPreAgendamento(_anterior: EstadoPreAgendamento, form: FormData): Promise<EstadoPreAgendamento> {
  const agora = Date.now()
  // Mensagens para quem pede, na língua da página (o que segue para o escritório fica em português).
  const [t, escritorio] = await Promise.all([getTextos(), getNomeEscritorio()])
  const SUCESSO = t.agendamento.sucesso
  const ERRO_GERAL = t.agendamento.erroGeral
  // Página escondida ou funcionalidade desligada: não se aceitam pedidos.
  if (!(await getPagina('agendamento'))) return { estado: 'erro', mensagem: t.agendamento.indisponivel }

  const { areas, atendimento } = await getDadosAssistente()
  const v = validarPreAgendamento(
    form,
    { areas: areas.map((a) => ({ id: Number(a.id), advogados: a.advogados.map((p) => Number(p.id)) })), atendimento: atendimento.map((o) => ({ valor: o.valor, escritorio: o.escritorio == null ? null : Number(o.escritorio) })) },
    agora,
    t,
  )
  // Para um robô a resposta parece um sucesso, para não lhe dar pistas.
  if (!v.ok && v.robo) return { estado: 'ok', mensagem: SUCESSO }
  if (!v.ok) return { estado: 'erro', mensagem: t.formulario.reveja, erros: v.erros }
  if (excedeuLimite(await ipDoPedido(), agora)) {
    return { estado: 'erro', mensagem: t.agendamento.muitosPedidos }
  }

  const d = v.dados
  const payload = await getCMS()
  // O aviso vai para o escritório: o atendimento em português, venha o pedido de que língua vier.
  // Leitura sem req, para não mudar a língua do resto do pedido.
  const escritorioPT =
    d.modalidade === 'video' || d.escritorio == null
      ? null
      : await payload
          .findByID({ collection: 'escritorios', id: d.escritorio, locale: 'pt', fallbackLocale: false, depth: 0, overrideAccess: true, select: { nome: true, rotuloAtendimento: true } })
          .catch(() => null)
  const rotuloAtendimento =
    d.modalidade === 'video'
      ? 'Por videochamada'
      : escritorioPT
        ? escritorioPT.rotuloAtendimento?.trim() || fmt(TEXTOS.pt.assistente.emEscritorio, { nome: escritorioPT.nome })
        : 'Presencial'

  let noLawflow = false
  if (intakeConfigurado()) {
    const area = areas.find((a) => Number(a.id) === d.area)
    const advogado = areas.flatMap((a) => a.advogados).find((p) => Number(p.id) === d.advogado)
    const privacidade = (await linksEm('rodape-legal')).find((l) => /privacidade/i.test(l.link))?.link ?? null
    const r = await enviarPedidoLawflow(
      {
        form: 'PRE_BOOKING',
        name: d.nome,
        organization: d.emNomeDe === 'empresa' ? d.empresa : null,
        email: d.email,
        phone: d.telefone,
        taxId: d.nif,
        subject: d.assunto,
        message: d.assunto,
        counterparty: d.contraparte,
        preferences: {
          practiceArea: area?.nome ?? null,
          modality: d.modalidade === 'video' ? 'Por videochamada' : 'Presencial',
          office: escritorioPT ? rotuloAtendimento : null,
          preferredDate: d.dataPreferida,
          period: PERIODOS.find((p) => p.value === d.periodo)?.label ?? null,
          lawyer: advogado?.nome ?? null,
        },
        consent: {
          // O texto que a pessoa aceitou, na língua em que o viu.
          text: textoConsentimento(fmt(t.agendamento.consentimento, { escritorio }), Boolean(privacidade), t.formulario.consentimentoLigacao, t.formulario.politicaPrivacidade),
          privacyPolicyUrl: privacidade ? new URL(privacidade, env.serverURL).toString() : null,
          at: new Date(agora).toISOString(),
        },
        pageUrl: `${env.serverURL}/agendamento`,
      },
      chaveDoPedido(form.get('pedido')),
    )
    noLawflow = r.ok
    await writeAudit(payload, {
      evento: r.ok ? 'pedido_lawflow' : 'pedido_lawflow_falhou',
      detalhe: r.ok ? `Pré-agendamento: referência ${r.referencia}` : `Pré-agendamento: ${r.motivo} (ficou no back-office)`,
    })
  }

  let id: number
  try {
    const doc = await payload.create({
      collection: 'agendamentos',
      data: {
        estado: 'pre-agendamento',
        origem: 'site',
        inicio: null,
        area: d.area,
        emNomeDe: d.emNomeDe,
        empresa: d.empresa,
        modalidade: d.modalidade,
        escritorio: d.escritorio,
        // Meio-dia UTC: o dia é o mesmo em qualquer fuso horário do back-office.
        dataPreferida: d.dataPreferida ? `${d.dataPreferida}T12:00:00.000Z` : null,
        periodoPreferido: d.periodo,
        advogado: d.advogado,
        // No LawFlow, o tema, a contraparte e o NIF ficam só lá (minimização, RGPD).
        assunto: noLawflow ? null : d.assunto,
        contraparte: noLawflow ? null : d.contraparte,
        nome: d.nome,
        email: d.email,
        telefone: d.telefone,
        nif: noLawflow ? null : d.nif,
        consentimentoRGPD: true,
        ...(noLawflow ? { notas: 'O pedido completo (tema, contraparte e NIF) está no LawFlow, em Potenciais Clientes.' } : {}),
      },
      overrideAccess: true,
    })
    id = doc.id
  } catch (e) {
    payload.logger.error({ err: e }, 'Pré-agendamento: falha ao gravar o pedido.')
    return { estado: 'erro', mensagem: ERRO_GERAL }
  }

  // O pedido já está gravado: uma falha no aviso por email fica só no registo do servidor.
  try {
    const [emails, rodape] = await Promise.all([
      payload.findGlobal({ slug: 'emails', overrideAccess: true }),
      // Email geral da língua do visitante (vazio nessa língua: o do PT).
      payload.findGlobal({ slug: 'rodape', overrideAccess: true, locale: await linguaAtual(), fallbackLocale: 'pt' }),
    ])
    const para = emails.emailPrincipal?.trim() || rodape.emailGeral?.trim()
    const lista = (l?: { email: string }[] | null) => (l ?? []).map((x) => x.email.trim()).filter(Boolean)
    if (para) {
      await payload.sendEmail({
        to: para,
        cc: lista(emails.cc),
        bcc: lista(emails.bcc),
        // Só o endereço, sem o nome: carregar em «Responder» escreve a quem fez o pedido.
        replyTo: d.email,
        ...emailPreAgendamento({ id, atendimento: rotuloAtendimento, periodo: d.periodo, dataPreferida: d.dataPreferida }, `${env.serverURL}/admin/collections/agendamentos/${id}`),
      })
    } else payload.logger.error('Pré-agendamento: sem email de destino (Definições > E-mails ou Rodapé).')
  } catch (e) {
    payload.logger.error({ err: e }, `Pré-agendamento ${id}: falha no aviso por email.`)
  }
  return { estado: 'ok', mensagem: SUCESSO }
}
