'use server'

import { writeAudit } from '@/hooks/audit'
import { fmt, porOmissao } from '@/i18n/site'
import { textosPT } from '@/i18n/site/pt'
import { textoConsentimento } from '@/lib/consentimento'
import { linguaAtual } from '@/lib/lingua'
import { avisoContactoLawflow, emailContacto, validarContacto, type EstadoContacto } from '@/lib/contacto'
import { env } from '@/lib/env'
import { chaveDoPedido, enviarPedidoLawflow, intakeConfigurado } from '@/lib/lawflow-intake'
import { criarLimite, ipDoPedido } from '@/lib/limite-envios'
import { getCMS, getNomeEscritorio, getTextos, linksEm } from '@/lib/site-data'

/** Até 5 mensagens em 10 minutos por endereço IP. */
const excedeuLimite = criarLimite(5, 10 * 60 * 1000)


/**
 * Envia a mensagem do formulário de Contactos para o email definido no
 * back-office (Definições > E-mails), com as cópias Cc e Bcc. "Responder a" é o
 * email de quem escreveu. Nada fica guardado na base de dados do site.
 *
 * Site → CRM (plano CRM/ERP, fase 5): com a chave do LawFlow, o pedido chega primeiro
 * ao LawFlow como Potencial Cliente e o email passa a ser só um aviso, sem a mensagem
 * (sigilo). Se o LawFlow não responder, segue o email completo, como antes.
 */
export async function enviarContacto(_anterior: EstadoContacto, form: FormData): Promise<EstadoContacto> {
  const agora = Date.now()
  // Mensagens para quem escreve, na língua da página (o que segue para o escritório fica em português).
  const [t, lingua, escritorio] = await Promise.all([getTextos(), linguaAtual(), getNomeEscritorio()])
  const ERRO_GERAL = t.formulario.erroGeral
  const payload = await getCMS()
  const [config, emails, rodape] = await Promise.all([
    payload.findGlobal({ slug: 'pagina-contactos', overrideAccess: true, locale: lingua, fallbackLocale: 'pt' }),
    payload.findGlobal({ slug: 'emails', overrideAccess: true }),
    payload.findGlobal({ slug: 'rodape', overrideAccess: true, locale: lingua, fallbackLocale: 'pt' }),
  ])
  const v = validarContacto(form, agora, t.formulario)
  // Para um robô a resposta parece um sucesso, para não lhe dar pistas.
  if (!v.ok && v.robo) return { estado: 'ok', mensagem: t.formulario.sucesso }
  if (!v.ok) return { estado: 'erro', mensagem: t.formulario.reveja, erros: v.erros }

  const extras = (config.camposDepoisMensagem ?? []).flatMap((c) => {
    const titulo = c.titulo?.trim()
    const valor = typeof c.id === 'string' ? String(form.get(`extra-${c.id}`) ?? '').trim().slice(0, c.tipo === 'texto' ? 5000 : 250) : ''
    return titulo ? [{ titulo, valor, obrigatorio: Boolean(c.obrigatorio) }] : []
  })
  if (extras.some((x) => x.obrigatorio && !x.valor)) return { estado: 'erro', mensagem: t.formulario.reveja }
  v.dados.extras = extras.filter((x) => x.valor).map(({ titulo, valor }) => ({ titulo, valor }))

  if (excedeuLimite(await ipDoPedido(), agora)) {
    return { estado: 'erro', mensagem: t.formulario.muitasMensagens }
  }

  const para = emails.emailPrincipal?.trim() || rodape.emailGeral?.trim()
  if (config.formularioVisivel === false || !para) {
    payload.logger.error('Formulário de contacto: sem email de destino (Definições > E-mails ou Rodapé).')
    return { estado: 'erro', mensagem: ERRO_GERAL }
  }
  const lista = (l?: { email: string }[] | null) => (l ?? []).map((x) => x.email.trim()).filter(Boolean)

  let noLawflow = false
  if (intakeConfigurado()) {
    const privacidade = (await linksEm('rodape-legal')).find((l) => /privacidade/i.test(l.link))?.link ?? null
    const r = await enviarPedidoLawflow(
      {
        form: 'CONTACT',
        name: v.dados.nome,
        email: v.dados.email,
        subject: v.dados.assunto,
        message: v.dados.mensagem,
        consent: {
          // O texto que a pessoa aceitou, na língua em que o viu.
          text: textoConsentimento(fmt(t.formulario.consentimentoContacto, { escritorio }), Boolean(privacidade), t.formulario.consentimentoLigacao, t.formulario.politicaPrivacidade),
          privacyPolicyUrl: privacidade ? new URL(privacidade, env.serverURL).toString() : null,
          at: new Date(agora).toISOString(),
        },
        pageUrl: `${env.serverURL}/contactos`,
      },
      chaveDoPedido(form.get('pedido')),
    )
    noLawflow = r.ok
    await writeAudit(payload, {
      evento: r.ok ? 'pedido_lawflow' : 'pedido_lawflow_falhou',
      detalhe: r.ok ? `Contacto: referência ${r.referencia}` : `Contacto: ${r.motivo} (seguiu por email)`,
    })
  }

  try {
    const enviado = await payload.sendEmail({
      to: para,
      cc: lista(emails.cc),
      bcc: lista(emails.bcc),
      // O aviso não leva os dados de quem escreveu: a resposta faz-se a partir do LawFlow.
      ...(noLawflow ? {} : { replyTo: `"${v.dados.nome.replace(/"/g, '')}" <${v.dados.email}>` }),
      ...(noLawflow ? avisoContactoLawflow(env.lawflow.webURL) : emailContacto(v.dados)),
    })
    // Sem fornecedor de email (Definições > E-mails) nada segue: não se diz que seguiu.
    // Com o pedido já no LawFlow não se perde, e a resposta continua a ser sucesso.
    if (!enviado && !noLawflow) {
      payload.logger.error('Formulário de contacto: mensagem não enviada, sem fornecedor de email.')
      return { estado: 'erro', mensagem: ERRO_GERAL }
    }
  } catch (e) {
    payload.logger.error({ err: e }, 'Formulário de contacto: falha no envio do email.')
    return { estado: 'erro', mensagem: ERRO_GERAL }
  }
  return { estado: 'ok', mensagem: porOmissao(config.mensagemSucesso, textosPT.contactos.formSucesso, t.contactos.formSucesso) }
}
