'use client'

import Link from '@/components/site/Link'
import React, { startTransition, useActionState, useEffect, useRef } from 'react'

import type { CampoContacto, EstadoContacto } from '@/lib/contacto'
import { useFmt, useTextos } from '@/components/site/Lingua'

type Acao = (anterior: EstadoContacto, form: FormData) => Promise<EstadoContacto>

/**
 * Formulário de contacto: Nome, Email, Assunto, Mensagem e o consentimento
 * RGPD (obrigatório em todos os formulários do site). Os erros aparecem junto
 * de cada campo e o foco vai para o primeiro campo com erro.
 */
export type CampoExtraContacto = { id?: string | null; titulo?: string | null; tipo?: 'linha' | 'texto' | null; obrigatorio?: boolean | null }

export function FormularioContacto({ acao, privacidade, camposExtra = [] }: { acao: Acao; privacidade?: string | null; camposExtra?: CampoExtraContacto[] }) {
  const t = useTextos()
  const f = useFmt()
  const [estado, enviar, aEnviar] = useActionState(acao, { estado: 'inicio' })
  const form = useRef<HTMLFormElement>(null)
  const aviso = useRef<HTMLParagraphElement>(null)
  const hora = useRef<HTMLInputElement>(null)
  // Uma chave por pedido (Idempotency-Key no LawFlow): um segundo clique não duplica; depois de enviado, outra.
  const pedido = useRef<string | null>(null)
  // Hora a que a página abriu no navegador (armadilha para robôs, validada no servidor).
  useEffect(() => {
    if (hora.current) hora.current.value = String(Date.now())
  }, [])

  const erros = estado.estado === 'erro' ? (estado.erros ?? {}) : {}

  useEffect(() => {
    if (estado.estado === 'ok') {
      form.current?.reset()
      pedido.current = null
      aviso.current?.focus()
    } else if (estado.estado === 'erro') {
      const primeiro = (['nome', 'email', 'assunto', 'mensagem', 'consentimento'] as CampoContacto[]).find((c) => estado.erros?.[c])
      if (primeiro) form.current?.querySelector<HTMLElement>(`[name="${primeiro}"]`)?.focus()
      else aviso.current?.focus()
    }
  }, [estado])

  const campo = (nome: CampoContacto) => ({
    id: `contacto-${nome}`,
    name: nome,
    'aria-invalid': erros[nome] ? true : undefined,
    'aria-describedby': erros[nome] ? `contacto-${nome}-erro` : undefined,
  })
  const erro = (nome: CampoContacto) =>
    erros[nome] ? (
      <p className="campo-erro" id={`contacto-${nome}-erro`}>
        {erros[nome]}
      </p>
    ) : null

  return (
    <form
      ref={form}
      action={enviar}
      // Com JavaScript, envio sem recarregar e sem o React limpar os campos quando há erros.
      onSubmit={(e) => {
        e.preventDefault()
        const dados = new FormData(e.currentTarget)
        pedido.current ??= globalThis.crypto?.randomUUID?.() ?? null
        if (pedido.current) dados.set('pedido', pedido.current)
        startTransition(() => enviar(dados))
      }}
      className="form-contacto"
      noValidate
    >
      <input ref={hora} type="hidden" name="t" defaultValue="" />
      {/* Campo-armadilha: invisível para pessoas, preenchido por robôs. */}
      <div className="armadilha" aria-hidden="true">
        <label htmlFor="contacto-website">{t.formulario.naoPreencher}</label>
        <input id="contacto-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="campos-2">
        <div className="campo">
          <label htmlFor="contacto-nome">{t.formulario.nome}</label>
          <input {...campo('nome')} className="input" type="text" autoComplete="name" required maxLength={120} />
          {erro('nome')}
        </div>
        <div className="campo">
          <label htmlFor="contacto-email">{t.formulario.email}</label>
          <input {...campo('email')} className="input" type="email" autoComplete="email" inputMode="email" required maxLength={200} />
          {erro('email')}
        </div>
      </div>
      <div className="campo">
        <label htmlFor="contacto-assunto">{t.formulario.assunto}</label>
        <input {...campo('assunto')} className="input" type="text" required maxLength={150} />
        {erro('assunto')}
      </div>
      <div className="campo">
        <label htmlFor="contacto-mensagem">{t.formulario.mensagem}</label>
        <textarea {...campo('mensagem')} className="input" rows={7} required maxLength={5000} />
        {erro('mensagem')}
      </div>
      {camposExtra.filter((c) => c.id && c.titulo?.trim()).map((c) => {
        const nome = `extra-${c.id}`
        return <div className="campo" key={c.id}>
          <label htmlFor={`contacto-${nome}`}>{c.titulo}{c.obrigatorio ? ' *' : ''}</label>
          {c.tipo === 'texto'
            ? <textarea id={`contacto-${nome}`} name={nome} className="input" rows={5} required={Boolean(c.obrigatorio)} maxLength={5000} />
            : <input id={`contacto-${nome}`} name={nome} className="input" type="text" required={Boolean(c.obrigatorio)} maxLength={250} />}
        </div>
      })}
      <div className="campo campo-check">
        <input {...campo('consentimento')} type="checkbox" value="sim" required />
        <label htmlFor="contacto-consentimento">
          {f(t.formulario.consentimentoContacto)}
          {privacidade ? (
            <>
              {t.formulario.consentimentoLigacao}<Link href={privacidade}>{t.formulario.politicaPrivacidade}</Link>
            </>
          ) : null}
          .
        </label>
        {erro('consentimento')}
      </div>

      <div className="form-acoes">
        <button type="submit" className="btn btn-primary" data-botao="contacto-enviar" disabled={aEnviar}>
          {aEnviar ? t.formulario.aEnviar : t.formulario.enviar}
        </button>
        <p
          ref={aviso}
          tabIndex={-1}
          role={estado.estado === 'erro' ? 'alert' : 'status'}
          className={estado.estado === 'erro' ? 'form-aviso erro' : 'form-aviso'}
        >
          {estado.estado === 'inicio' ? '' : estado.mensagem}
        </p>
      </div>
    </form>
  )
}
