import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

import { caminhoSeguro } from '@/lib/caminho'

/** Sai da pré-visualização: o site volta a mostrar só o que está publicado. */
export async function GET(request: Request) {
  ;(await draftMode()).disable()
  redirect(caminhoSeguro(new URL(request.url).searchParams.get('caminho')))
}
