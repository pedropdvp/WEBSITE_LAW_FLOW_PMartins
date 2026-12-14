import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('pt', 'en', 'fr', 'es', 'zh');
  CREATE TYPE "public"."enum_links_locais" AS ENUM('menu-topo', 'menu-rodape', 'rodape-legal', 'redes-sociais', 'botao-topo', 'botoes-destaque', 'botoes-404');
  CREATE TYPE "public"."enum_links_estilo" AS ENUM('principal', 'secundario');
  CREATE TYPE "public"."enum__links_v_version_locais" AS ENUM('menu-topo', 'menu-rodape', 'rodape-legal', 'redes-sociais', 'botao-topo', 'botoes-destaque', 'botoes-404');
  CREATE TYPE "public"."enum__links_v_version_estilo" AS ENUM('principal', 'secundario');
  CREATE TYPE "public"."enum_paginas_traducoes_revistas" AS ENUM('en', 'fr', 'es');
  CREATE TYPE "public"."enum_paginas_blocks_texto_distancia_seguinte" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_paginas_blocks_texto_fonte" AS ENUM('sans', 'serif', 'mono');
  CREATE TYPE "public"."enum_paginas_blocks_texto_tamanho" AS ENUM('pequeno', 'normal', 'medio', 'grande', 'muito-grande');
  CREATE TYPE "public"."enum_paginas_blocks_texto_alinhamento" AS ENUM('justificado', 'esquerda', 'centro', 'direita');
  CREATE TYPE "public"."enum_paginas_blocks_imagem_distancia_seguinte" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_paginas_blocks_chamada_distancia_seguinte" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_paginas_blocks_faq_distancia_seguinte" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_paginas_distancias_migalhas_para_titulo" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_paginas_distancias_titulo_para_introducao" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_paginas_distancias_cabecalho_para_conteudo" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_paginas_distancias_conteudo_para_rodape" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_paginas_largura" AS ENUM('leitura', 'larga');
  CREATE TYPE "public"."enum_paginas_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__paginas_v_version_traducoes_revistas" AS ENUM('en', 'fr', 'es');
  CREATE TYPE "public"."enum__paginas_v_blocks_texto_distancia_seguinte" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__paginas_v_blocks_texto_fonte" AS ENUM('sans', 'serif', 'mono');
  CREATE TYPE "public"."enum__paginas_v_blocks_texto_tamanho" AS ENUM('pequeno', 'normal', 'medio', 'grande', 'muito-grande');
  CREATE TYPE "public"."enum__paginas_v_blocks_texto_alinhamento" AS ENUM('justificado', 'esquerda', 'centro', 'direita');
  CREATE TYPE "public"."enum__paginas_v_blocks_imagem_distancia_seguinte" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__paginas_v_blocks_chamada_distancia_seguinte" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__paginas_v_blocks_faq_distancia_seguinte" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__paginas_v_version_distancias_migalhas_para_titulo" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__paginas_v_version_distancias_titulo_para_introducao" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__paginas_v_version_distancias_cabecalho_para_conteudo" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__paginas_v_version_distancias_conteudo_para_rodape" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__paginas_v_version_largura" AS ENUM('leitura', 'larga');
  CREATE TYPE "public"."enum__paginas_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__paginas_v_published_locale" AS ENUM('pt', 'en', 'fr', 'es', 'zh');
  CREATE TYPE "public"."enum_areas_tamanhos_nome" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum_areas_tamanhos_nome_na_lista" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum_areas_tamanhos_resposta" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum_areas_tamanhos_titulo_como_ajudar" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum_areas_tamanhos_descricao" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum_areas_tamanhos_subareas" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum_areas_tamanhos_detalhe_subareas" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum_areas_tamanhos_perguntas" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum_areas_tamanhos_respostas_faq" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum_areas_distancias_migalhas_para_nome" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_areas_distancias_nome_para_resposta" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_areas_distancias_resposta_para_botao" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_areas_distancias_cabecalho_para_conteudo" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_areas_distancias_titulo_para_descricao" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_areas_distancias_descricao_para_faq" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_areas_distancias_conteudo_para_responsaveis" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_areas_distancias_responsaveis_para_artigos" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_areas_distancias_artigos_para_voltar" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_areas_distancias_voltar_para_rodape" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_areas_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__areas_v_version_tamanhos_nome" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum__areas_v_version_tamanhos_nome_na_lista" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum__areas_v_version_tamanhos_resposta" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum__areas_v_version_tamanhos_titulo_como_ajudar" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum__areas_v_version_tamanhos_descricao" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum__areas_v_version_tamanhos_subareas" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum__areas_v_version_tamanhos_detalhe_subareas" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum__areas_v_version_tamanhos_perguntas" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum__areas_v_version_tamanhos_respostas_faq" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum__areas_v_version_distancias_migalhas_para_nome" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__areas_v_version_distancias_nome_para_resposta" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__areas_v_version_distancias_resposta_para_botao" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__areas_v_version_distancias_cabecalho_para_conteudo" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__areas_v_version_distancias_titulo_para_descricao" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__areas_v_version_distancias_descricao_para_faq" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__areas_v_version_distancias_conteudo_para_responsaveis" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__areas_v_version_distancias_responsaveis_para_artigos" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__areas_v_version_distancias_artigos_para_voltar" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__areas_v_version_distancias_voltar_para_rodape" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__areas_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__areas_v_published_locale" AS ENUM('pt', 'en', 'fr', 'es', 'zh');
  CREATE TYPE "public"."enum_advogados_linguas" AS ENUM('pt', 'en', 'fr', 'es', 'zh');
  CREATE TYPE "public"."enum_advogados_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__advogados_v_version_linguas" AS ENUM('pt', 'en', 'fr', 'es', 'zh');
  CREATE TYPE "public"."enum__advogados_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__advogados_v_published_locale" AS ENUM('pt', 'en', 'fr', 'es', 'zh');
  CREATE TYPE "public"."enum_artigos_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_artigos_tipo" AS ENUM('opiniao', 'alerta', 'media');
  CREATE TYPE "public"."enum_artigos_formato" AS ENUM('site', 'externo');
  CREATE TYPE "public"."enum__artigos_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__artigos_v_published_locale" AS ENUM('pt', 'en', 'fr', 'es', 'zh');
  CREATE TYPE "public"."enum__artigos_v_version_tipo" AS ENUM('opiniao', 'alerta', 'media');
  CREATE TYPE "public"."enum__artigos_v_version_formato" AS ENUM('site', 'externo');
  CREATE TYPE "public"."enum_agendamentos_estado" AS ENUM('pre-agendamento', 'marcado', 'confirmado', 'realizado', 'cancelado', 'faltou');
  CREATE TYPE "public"."enum_agendamentos_em_nome_de" AS ENUM('particular', 'empresa');
  CREATE TYPE "public"."enum_agendamentos_modalidade" AS ENUM('presencial', 'video', 'lisboa', 'porto');
  CREATE TYPE "public"."enum_agendamentos_periodo_preferido" AS ENUM('manha', 'tarde', 'indiferente');
  CREATE TYPE "public"."enum_agendamentos_origem" AS ENUM('site', 'telefone', 'email', 'presencial');
  CREATE TYPE "public"."enum_redirecionamentos_tipo" AS ENUM('301', '302');
  CREATE TYPE "public"."enum_redes_sociais_rede" AS ENUM('linkedin', 'facebook', 'instagram', 'tiktok', 'youtube', 'x', 'personalizada');
  CREATE TYPE "public"."enum__redes_sociais_v_version_rede" AS ENUM('linkedin', 'facebook', 'instagram', 'tiktok', 'youtube', 'x', 'personalizada');
  CREATE TYPE "public"."enum_users_modulos" AS ENUM('menus', 'equipa', 'areas', 'artigos', 'agendamento', 'pagamentos', 'media', 'escritorios', 'links', 'redirecionamentos', 'redesSociais', 'cabecalho', 'rodape', 'emails', 'marca', 'tema', 'idiomas', 'assistente', 'pesquisa', 'areaReservada', 'utilizadores', 'rascunhos', 'auditoria', 'faturacao');
  CREATE TYPE "public"."enum_users_perfil" AS ENUM('admin', 'socio', 'advogado', 'assistente');
  CREATE TYPE "public"."enum_users_tipo" AS ENUM('interno', 'externo');
  CREATE TYPE "public"."enum_organizacoes_tipo" AS ENUM('escritorio', 'cliente', 'parceiro');
  CREATE TYPE "public"."enum_rascunhos_estado" AS ENUM('pendente', 'aprovado', 'rejeitado', 'eliminado');
  CREATE TYPE "public"."enum_rascunhos_colecao" AS ENUM('paginas', 'areas', 'advogados', 'artigos');
  CREATE TYPE "public"."enum_registos_auditoria_evento" AS ENUM('criacao', 'alteracao', 'rascunho', 'publicacao', 'eliminacao', 'login', 'login_recusado', 'logout', 'conta_associada', 'conta_criada_lawflow', 'pedido_lawflow', 'pedido_lawflow_falhou', 'sessoes_terminadas', 'exportacao');
  CREATE TYPE "public"."enum_opcoes_mensais_modulo" AS ENUM('menus', 'equipa', 'areas', 'artigos', 'agendamento', 'pagamentos', 'media', 'escritorios', 'links', 'redirecionamentos', 'redesSociais', 'cabecalho', 'rodape', 'emails', 'marca', 'tema', 'idiomas', 'assistente', 'pesquisa', 'areaReservada', 'utilizadores', 'rascunhos', 'auditoria', 'faturacao', 'outra');
  CREATE TYPE "public"."enum_opcoes_mensais_estado" AS ENUM('ativa', 'suspensa', 'terminada');
  CREATE TYPE "public"."enum_cobrancas_estado" AS ENUM('por-emitir', 'emitida', 'paga', 'anulada');
  CREATE TYPE "public"."enum_traducoes_lingua" AS ENUM('en', 'fr', 'es');
  CREATE TYPE "public"."enum_traducoes_estado" AS ENUM('automatica', 'revista', 'aprovada');
  CREATE TYPE "public"."enum_inicio_logotipo_velocidade" AS ENUM('duracao', 'normal');
  CREATE TYPE "public"."enum_inicio_letra_titulo_tamanho" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum_inicio_letra_titulo_fonte" AS ENUM('padrao', 'source-serif-4', 'playfair-display', 'lora', 'merriweather', 'eb-garamond', 'cormorant-garamond', 'geist', 'newsreader', 'work-sans', 'inter', 'source-sans-3', 'lato', 'open-sans', 'nunito-sans', 'hanken-grotesk');
  CREATE TYPE "public"."enum_inicio_letra_titulo_espessura" AS ENUM('padrao', '400', '500', '600');
  CREATE TYPE "public"."enum_inicio_letra_subtitulo_tamanho" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum_inicio_letra_subtitulo_fonte" AS ENUM('padrao', 'source-serif-4', 'playfair-display', 'lora', 'merriweather', 'eb-garamond', 'cormorant-garamond', 'geist', 'newsreader', 'work-sans', 'inter', 'source-sans-3', 'lato', 'open-sans', 'nunito-sans', 'hanken-grotesk');
  CREATE TYPE "public"."enum_inicio_letra_subtitulo_espessura" AS ENUM('padrao', '400', '500', '600');
  CREATE TYPE "public"."enum_inicio_carrossel_ajuste" AS ENUM('conter', 'preencher', 'esticar');
  CREATE TYPE "public"."enum_inicio_noticias_velocidade" AS ENUM('lenta', 'normal', 'rapida');
  CREATE TYPE "public"."enum_inicio_distancias_topo_do_destaque" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_inicio_distancias_etiqueta_para_titulo" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_inicio_distancias_titulo_para_subtitulo" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_inicio_distancias_subtitulo_para_botoes" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_inicio_distancias_fim_do_destaque" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_inicio_distancias_destaque_para_faixa" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_inicio_distancias_faixa_para_equipa" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_inicio_distancias_equipa_titulo_para_cartoes" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_inicio_distancias_equipa_para_rodape" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__inicio_v_version_logotipo_velocidade" AS ENUM('duracao', 'normal');
  CREATE TYPE "public"."enum__inicio_v_version_letra_titulo_tamanho" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum__inicio_v_version_letra_titulo_fonte" AS ENUM('padrao', 'source-serif-4', 'playfair-display', 'lora', 'merriweather', 'eb-garamond', 'cormorant-garamond', 'geist', 'newsreader', 'work-sans', 'inter', 'source-sans-3', 'lato', 'open-sans', 'nunito-sans', 'hanken-grotesk');
  CREATE TYPE "public"."enum__inicio_v_version_letra_titulo_espessura" AS ENUM('padrao', '400', '500', '600');
  CREATE TYPE "public"."enum__inicio_v_version_letra_subtitulo_tamanho" AS ENUM('padrao', '12', '13', '14', '15', '16', '17', '18', '20', '22', '24', '28', '32', '36', '40', '48', '56', '64');
  CREATE TYPE "public"."enum__inicio_v_version_letra_subtitulo_fonte" AS ENUM('padrao', 'source-serif-4', 'playfair-display', 'lora', 'merriweather', 'eb-garamond', 'cormorant-garamond', 'geist', 'newsreader', 'work-sans', 'inter', 'source-sans-3', 'lato', 'open-sans', 'nunito-sans', 'hanken-grotesk');
  CREATE TYPE "public"."enum__inicio_v_version_letra_subtitulo_espessura" AS ENUM('padrao', '400', '500', '600');
  CREATE TYPE "public"."enum__inicio_v_version_carrossel_ajuste" AS ENUM('conter', 'preencher', 'esticar');
  CREATE TYPE "public"."enum__inicio_v_version_noticias_velocidade" AS ENUM('lenta', 'normal', 'rapida');
  CREATE TYPE "public"."enum__inicio_v_version_distancias_topo_do_destaque" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__inicio_v_version_distancias_etiqueta_para_titulo" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__inicio_v_version_distancias_titulo_para_subtitulo" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__inicio_v_version_distancias_subtitulo_para_botoes" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__inicio_v_version_distancias_fim_do_destaque" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__inicio_v_version_distancias_destaque_para_faixa" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__inicio_v_version_distancias_faixa_para_equipa" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__inicio_v_version_distancias_equipa_titulo_para_cartoes" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__inicio_v_version_distancias_equipa_para_rodape" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_contactos_campos_extra_tipo" AS ENUM('linha', 'texto');
  CREATE TYPE "public"."enum__contactos_campos_extra_v_tipo" AS ENUM('linha', 'texto');
  CREATE TYPE "public"."enum_emails_fornecedor" AS ENUM('smtp');
  CREATE TYPE "public"."enum_emails_smtp_seguranca" AS ENUM('starttls', 'ssl');
  CREATE TYPE "public"."enum__emails_v_version_fornecedor" AS ENUM('smtp');
  CREATE TYPE "public"."enum__emails_v_version_smtp_seguranca" AS ENUM('starttls', 'ssl');
  CREATE TYPE "public"."enum_cabecalho_posicao_menu" AS ENUM('topo', 'esquerda', 'direita');
  CREATE TYPE "public"."enum_cabecalho_estilo_barra" AS ENUM('classica', 'flutuante');
  CREATE TYPE "public"."enum_cabecalho_modos_cor" AS ENUM('ambos', 'claro', 'escuro');
  CREATE TYPE "public"."enum__cabecalho_v_version_posicao_menu" AS ENUM('topo', 'esquerda', 'direita');
  CREATE TYPE "public"."enum__cabecalho_v_version_estilo_barra" AS ENUM('classica', 'flutuante');
  CREATE TYPE "public"."enum__cabecalho_v_version_modos_cor" AS ENUM('ambos', 'claro', 'escuro');
  CREATE TYPE "public"."enum_tema_fonte_titulos" AS ENUM('source-serif-4', 'playfair-display', 'lora', 'merriweather', 'eb-garamond', 'cormorant-garamond', 'geist', 'newsreader');
  CREATE TYPE "public"."enum_tema_fonte_texto" AS ENUM('work-sans', 'inter', 'source-sans-3', 'lato', 'open-sans', 'nunito-sans', 'geist', 'hanken-grotesk');
  CREATE TYPE "public"."enum_tema_fonte_menu" AS ENUM('texto', 'work-sans', 'inter', 'source-sans-3', 'lato', 'open-sans', 'nunito-sans', 'geist', 'hanken-grotesk', 'roboto-mono');
  CREATE TYPE "public"."enum__tema_v_version_fonte_titulos" AS ENUM('source-serif-4', 'playfair-display', 'lora', 'merriweather', 'eb-garamond', 'cormorant-garamond', 'geist', 'newsreader');
  CREATE TYPE "public"."enum__tema_v_version_fonte_texto" AS ENUM('work-sans', 'inter', 'source-sans-3', 'lato', 'open-sans', 'nunito-sans', 'geist', 'hanken-grotesk');
  CREATE TYPE "public"."enum__tema_v_version_fonte_menu" AS ENUM('texto', 'work-sans', 'inter', 'source-sans-3', 'lato', 'open-sans', 'nunito-sans', 'geist', 'hanken-grotesk', 'roboto-mono');
  CREATE TYPE "public"."enum_botoes_especificos_botao" AS ENUM('marcar-topo', 'destaque-inicio', 'menu-movel-marcar', 'menu-movel-pesquisa', 'area-marcar', 'assistente-marcar', 'advogado-marcar', 'artigos-filtrar', 'artigos-limpar', 'artigo-original', 'artigo-pdf', 'artigo-marcar', 'agendamento-enviar', 'agendamento-contactos', 'contacto-enviar', 'bloco-chamada', 'pagina-404', 'erro-repetir', 'erro-inicio');
  CREATE TYPE "public"."enum_botoes_especificos_forma" AS ENUM('padrao', 'retangulo', 'arredondado');
  CREATE TYPE "public"."enum_botoes_especificos_espessura_borda" AS ENUM('padrao', '0', '1', '2', '3', '4', '5', '6', '8');
  CREATE TYPE "public"."enum_botoes_especificos_efeito" AS ENUM('padrao', 'escurecer', 'encolher', 'afundar', 'nenhum');
  CREATE TYPE "public"."enum_botoes_personalizados_estilo" AS ENUM('principal', 'secundario');
  CREATE TYPE "public"."enum_botoes_personalizados_forma" AS ENUM('padrao', 'retangulo', 'arredondado');
  CREATE TYPE "public"."enum_botoes_personalizados_espessura_borda" AS ENUM('padrao', '0', '1', '2', '3', '4', '5', '6', '8');
  CREATE TYPE "public"."enum_botoes_personalizados_efeito" AS ENUM('padrao', 'escurecer', 'encolher', 'afundar', 'nenhum');
  CREATE TYPE "public"."enum_botoes_todos_forma" AS ENUM('padrao', 'retangulo', 'arredondado');
  CREATE TYPE "public"."enum_botoes_todos_espessura_borda" AS ENUM('padrao', '0', '1', '2', '3', '4', '5', '6', '8');
  CREATE TYPE "public"."enum_botoes_todos_efeito" AS ENUM('padrao', 'escurecer', 'encolher', 'afundar');
  CREATE TYPE "public"."enum__botoes_v_version_especificos_botao" AS ENUM('marcar-topo', 'destaque-inicio', 'menu-movel-marcar', 'menu-movel-pesquisa', 'area-marcar', 'assistente-marcar', 'advogado-marcar', 'artigos-filtrar', 'artigos-limpar', 'artigo-original', 'artigo-pdf', 'artigo-marcar', 'agendamento-enviar', 'agendamento-contactos', 'contacto-enviar', 'bloco-chamada', 'pagina-404', 'erro-repetir', 'erro-inicio');
  CREATE TYPE "public"."enum__botoes_v_version_especificos_forma" AS ENUM('padrao', 'retangulo', 'arredondado');
  CREATE TYPE "public"."enum__botoes_v_version_especificos_espessura_borda" AS ENUM('padrao', '0', '1', '2', '3', '4', '5', '6', '8');
  CREATE TYPE "public"."enum__botoes_v_version_especificos_efeito" AS ENUM('padrao', 'escurecer', 'encolher', 'afundar', 'nenhum');
  CREATE TYPE "public"."enum__botoes_v_version_personalizados_estilo" AS ENUM('principal', 'secundario');
  CREATE TYPE "public"."enum__botoes_v_version_personalizados_forma" AS ENUM('padrao', 'retangulo', 'arredondado');
  CREATE TYPE "public"."enum__botoes_v_version_personalizados_espessura_borda" AS ENUM('padrao', '0', '1', '2', '3', '4', '5', '6', '8');
  CREATE TYPE "public"."enum__botoes_v_version_personalizados_efeito" AS ENUM('padrao', 'escurecer', 'encolher', 'afundar', 'nenhum');
  CREATE TYPE "public"."enum__botoes_v_version_todos_forma" AS ENUM('padrao', 'retangulo', 'arredondado');
  CREATE TYPE "public"."enum__botoes_v_version_todos_espessura_borda" AS ENUM('padrao', '0', '1', '2', '3', '4', '5', '6', '8');
  CREATE TYPE "public"."enum__botoes_v_version_todos_efeito" AS ENUM('padrao', 'escurecer', 'encolher', 'afundar');
  CREATE TYPE "public"."enum_fundo_tipo" AS ENUM('tema', 'cor', 'fotografia', 'video');
  CREATE TYPE "public"."enum_fundo_ajuste" AS ENUM('cobrir', 'repetir');
  CREATE TYPE "public"."enum_fundo_posicao" AS ENUM('topo', 'centro', 'baixo');
  CREATE TYPE "public"."enum__fundo_v_version_tipo" AS ENUM('tema', 'cor', 'fotografia', 'video');
  CREATE TYPE "public"."enum__fundo_v_version_ajuste" AS ENUM('cobrir', 'repetir');
  CREATE TYPE "public"."enum__fundo_v_version_posicao" AS ENUM('topo', 'centro', 'baixo');
  CREATE TYPE "public"."enum_rodape_fundo_tipo" AS ENUM('tema', 'cor', 'fotografia', 'hero');
  CREATE TYPE "public"."enum_rodape_fundo_posicao" AS ENUM('topo', 'centro', 'baixo');
  CREATE TYPE "public"."enum__rodape_v_version_fundo_tipo" AS ENUM('tema', 'cor', 'fotografia', 'hero');
  CREATE TYPE "public"."enum__rodape_v_version_fundo_posicao" AS ENUM('topo', 'centro', 'baixo');
  CREATE TYPE "public"."enum_idiomas_variant_chines" AS ENUM('zh-Hans', 'zh-Hant');
  CREATE TYPE "public"."enum__idiomas_v_version_variant_chines" AS ENUM('zh-Hans', 'zh-Hant');
  CREATE TYPE "public"."enum_plataforma_plano" AS ENUM('basico', 'profissional', 'personalizado');
  CREATE TYPE "public"."enum__plataforma_v_version_plano" AS ENUM('basico', 'profissional', 'personalizado');
  CREATE TABLE "links_locais" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_links_locais",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "links" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"ordem" numeric DEFAULT 100,
  	"estilo" "enum_links_estilo" DEFAULT 'principal',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "links_locales" (
  	"rotulo" varchar,
  	"endereco" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_links_v_version_locais" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__links_v_version_locais",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_links_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_visivel" boolean DEFAULT true,
  	"version_ordem" numeric DEFAULT 100,
  	"version_estilo" "enum__links_v_version_estilo" DEFAULT 'principal',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_links_v_locales" (
  	"version_rotulo" varchar,
  	"version_endereco" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "paginas_traducoes_revistas" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_paginas_traducoes_revistas",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "paginas_blocks_texto" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"distancia_seguinte" "enum_paginas_blocks_texto_distancia_seguinte" DEFAULT 'padrao',
  	"titulo" varchar,
  	"fonte" "enum_paginas_blocks_texto_fonte" DEFAULT 'sans',
  	"tamanho" "enum_paginas_blocks_texto_tamanho" DEFAULT 'normal',
  	"alinhamento" "enum_paginas_blocks_texto_alinhamento" DEFAULT 'justificado',
  	"cor" varchar,
  	"cor_escuro" varchar,
  	"corpo" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "paginas_blocks_imagem" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"distancia_seguinte" "enum_paginas_blocks_imagem_distancia_seguinte" DEFAULT 'padrao',
  	"imagem_id" integer,
  	"legenda" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "paginas_blocks_chamada" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"distancia_seguinte" "enum_paginas_blocks_chamada_distancia_seguinte" DEFAULT 'padrao',
  	"titulo" varchar,
  	"texto" varchar,
  	"botao_personalizado" varchar,
  	"botao_texto" varchar DEFAULT 'Marcar consulta',
  	"botao_link" varchar DEFAULT '/contactos#formulario',
  	"block_name" varchar
  );
  
  CREATE TABLE "paginas_blocks_faq_itens" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"pergunta" varchar,
  	"resposta" varchar
  );
  
  CREATE TABLE "paginas_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"distancia_seguinte" "enum_paginas_blocks_faq_distancia_seguinte" DEFAULT 'padrao',
  	"block_name" varchar
  );
  
  CREATE TABLE "paginas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"distancias_migalhas_para_titulo" "enum_paginas_distancias_migalhas_para_titulo" DEFAULT 'padrao',
  	"distancias_titulo_para_introducao" "enum_paginas_distancias_titulo_para_introducao" DEFAULT 'padrao',
  	"distancias_cabecalho_para_conteudo" "enum_paginas_distancias_cabecalho_para_conteudo" DEFAULT 'padrao',
  	"distancias_conteudo_para_rodape" "enum_paginas_distancias_conteudo_para_rodape" DEFAULT 'padrao',
  	"a_implementar" boolean DEFAULT true,
  	"pagina_juridica" boolean DEFAULT false,
  	"largura" "enum_paginas_largura" DEFAULT 'leitura',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_paginas_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "paginas_locales" (
  	"titulo" varchar,
  	"introducao" varchar,
  	"slug" varchar,
  	"seo_titulo" varchar,
  	"seo_descricao" varchar,
  	"seo_imagem_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_paginas_v_version_traducoes_revistas" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__paginas_v_version_traducoes_revistas",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_paginas_v_blocks_texto" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"distancia_seguinte" "enum__paginas_v_blocks_texto_distancia_seguinte" DEFAULT 'padrao',
  	"titulo" varchar,
  	"fonte" "enum__paginas_v_blocks_texto_fonte" DEFAULT 'sans',
  	"tamanho" "enum__paginas_v_blocks_texto_tamanho" DEFAULT 'normal',
  	"alinhamento" "enum__paginas_v_blocks_texto_alinhamento" DEFAULT 'justificado',
  	"cor" varchar,
  	"cor_escuro" varchar,
  	"corpo" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_paginas_v_blocks_imagem" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"distancia_seguinte" "enum__paginas_v_blocks_imagem_distancia_seguinte" DEFAULT 'padrao',
  	"imagem_id" integer,
  	"legenda" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_paginas_v_blocks_chamada" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"distancia_seguinte" "enum__paginas_v_blocks_chamada_distancia_seguinte" DEFAULT 'padrao',
  	"titulo" varchar,
  	"texto" varchar,
  	"botao_personalizado" varchar,
  	"botao_texto" varchar DEFAULT 'Marcar consulta',
  	"botao_link" varchar DEFAULT '/contactos#formulario',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_paginas_v_blocks_faq_itens" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"pergunta" varchar,
  	"resposta" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_paginas_v_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"distancia_seguinte" "enum__paginas_v_blocks_faq_distancia_seguinte" DEFAULT 'padrao',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_paginas_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_visivel" boolean DEFAULT true,
  	"version_distancias_migalhas_para_titulo" "enum__paginas_v_version_distancias_migalhas_para_titulo" DEFAULT 'padrao',
  	"version_distancias_titulo_para_introducao" "enum__paginas_v_version_distancias_titulo_para_introducao" DEFAULT 'padrao',
  	"version_distancias_cabecalho_para_conteudo" "enum__paginas_v_version_distancias_cabecalho_para_conteudo" DEFAULT 'padrao',
  	"version_distancias_conteudo_para_rodape" "enum__paginas_v_version_distancias_conteudo_para_rodape" DEFAULT 'padrao',
  	"version_a_implementar" boolean DEFAULT true,
  	"version_pagina_juridica" boolean DEFAULT false,
  	"version_largura" "enum__paginas_v_version_largura" DEFAULT 'leitura',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__paginas_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__paginas_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_paginas_v_locales" (
  	"version_titulo" varchar,
  	"version_introducao" varchar,
  	"version_slug" varchar,
  	"version_seo_titulo" varchar,
  	"version_seo_descricao" varchar,
  	"version_seo_imagem_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "areas_subareas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"visivel_na_area" boolean DEFAULT true,
  	"nome" varchar,
  	"detalhe" varchar
  );
  
  CREATE TABLE "areas_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"pergunta" varchar,
  	"resposta" varchar
  );
  
  CREATE TABLE "areas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"ordem" numeric DEFAULT 100,
  	"tamanhos_nome" "enum_areas_tamanhos_nome" DEFAULT 'padrao',
  	"tamanhos_nome_na_lista" "enum_areas_tamanhos_nome_na_lista" DEFAULT 'padrao',
  	"tamanhos_resposta" "enum_areas_tamanhos_resposta" DEFAULT 'padrao',
  	"tamanhos_titulo_como_ajudar" "enum_areas_tamanhos_titulo_como_ajudar" DEFAULT 'padrao',
  	"tamanhos_descricao" "enum_areas_tamanhos_descricao" DEFAULT 'padrao',
  	"tamanhos_subareas" "enum_areas_tamanhos_subareas" DEFAULT 'padrao',
  	"tamanhos_detalhe_subareas" "enum_areas_tamanhos_detalhe_subareas" DEFAULT 'padrao',
  	"tamanhos_perguntas" "enum_areas_tamanhos_perguntas" DEFAULT 'padrao',
  	"tamanhos_respostas_faq" "enum_areas_tamanhos_respostas_faq" DEFAULT 'padrao',
  	"distancias_migalhas_para_nome" "enum_areas_distancias_migalhas_para_nome" DEFAULT 'padrao',
  	"distancias_nome_para_resposta" "enum_areas_distancias_nome_para_resposta" DEFAULT 'padrao',
  	"distancias_resposta_para_botao" "enum_areas_distancias_resposta_para_botao" DEFAULT 'padrao',
  	"distancias_cabecalho_para_conteudo" "enum_areas_distancias_cabecalho_para_conteudo" DEFAULT 'padrao',
  	"distancias_titulo_para_descricao" "enum_areas_distancias_titulo_para_descricao" DEFAULT 'padrao',
  	"distancias_descricao_para_faq" "enum_areas_distancias_descricao_para_faq" DEFAULT 'padrao',
  	"distancias_conteudo_para_responsaveis" "enum_areas_distancias_conteudo_para_responsaveis" DEFAULT 'padrao',
  	"distancias_responsaveis_para_artigos" "enum_areas_distancias_responsaveis_para_artigos" DEFAULT 'padrao',
  	"distancias_artigos_para_voltar" "enum_areas_distancias_artigos_para_voltar" DEFAULT 'padrao',
  	"distancias_voltar_para_rodape" "enum_areas_distancias_voltar_para_rodape" DEFAULT 'padrao',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_areas_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "areas_locales" (
  	"nome" varchar,
  	"slug" varchar,
  	"curto" varchar,
  	"frase" varchar,
  	"resposta" varchar,
  	"titulo_como_ajudar" varchar,
  	"descricao" jsonb,
  	"seo_titulo" varchar,
  	"seo_descricao" varchar,
  	"seo_imagem_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "areas_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"advogados_id" integer
  );
  
  CREATE TABLE "_areas_v_version_subareas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"visivel_na_area" boolean DEFAULT true,
  	"nome" varchar,
  	"detalhe" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_areas_v_version_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"pergunta" varchar,
  	"resposta" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_areas_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_visivel" boolean DEFAULT true,
  	"version_ordem" numeric DEFAULT 100,
  	"version_tamanhos_nome" "enum__areas_v_version_tamanhos_nome" DEFAULT 'padrao',
  	"version_tamanhos_nome_na_lista" "enum__areas_v_version_tamanhos_nome_na_lista" DEFAULT 'padrao',
  	"version_tamanhos_resposta" "enum__areas_v_version_tamanhos_resposta" DEFAULT 'padrao',
  	"version_tamanhos_titulo_como_ajudar" "enum__areas_v_version_tamanhos_titulo_como_ajudar" DEFAULT 'padrao',
  	"version_tamanhos_descricao" "enum__areas_v_version_tamanhos_descricao" DEFAULT 'padrao',
  	"version_tamanhos_subareas" "enum__areas_v_version_tamanhos_subareas" DEFAULT 'padrao',
  	"version_tamanhos_detalhe_subareas" "enum__areas_v_version_tamanhos_detalhe_subareas" DEFAULT 'padrao',
  	"version_tamanhos_perguntas" "enum__areas_v_version_tamanhos_perguntas" DEFAULT 'padrao',
  	"version_tamanhos_respostas_faq" "enum__areas_v_version_tamanhos_respostas_faq" DEFAULT 'padrao',
  	"version_distancias_migalhas_para_nome" "enum__areas_v_version_distancias_migalhas_para_nome" DEFAULT 'padrao',
  	"version_distancias_nome_para_resposta" "enum__areas_v_version_distancias_nome_para_resposta" DEFAULT 'padrao',
  	"version_distancias_resposta_para_botao" "enum__areas_v_version_distancias_resposta_para_botao" DEFAULT 'padrao',
  	"version_distancias_cabecalho_para_conteudo" "enum__areas_v_version_distancias_cabecalho_para_conteudo" DEFAULT 'padrao',
  	"version_distancias_titulo_para_descricao" "enum__areas_v_version_distancias_titulo_para_descricao" DEFAULT 'padrao',
  	"version_distancias_descricao_para_faq" "enum__areas_v_version_distancias_descricao_para_faq" DEFAULT 'padrao',
  	"version_distancias_conteudo_para_responsaveis" "enum__areas_v_version_distancias_conteudo_para_responsaveis" DEFAULT 'padrao',
  	"version_distancias_responsaveis_para_artigos" "enum__areas_v_version_distancias_responsaveis_para_artigos" DEFAULT 'padrao',
  	"version_distancias_artigos_para_voltar" "enum__areas_v_version_distancias_artigos_para_voltar" DEFAULT 'padrao',
  	"version_distancias_voltar_para_rodape" "enum__areas_v_version_distancias_voltar_para_rodape" DEFAULT 'padrao',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__areas_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__areas_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_areas_v_locales" (
  	"version_nome" varchar,
  	"version_slug" varchar,
  	"version_curto" varchar,
  	"version_frase" varchar,
  	"version_resposta" varchar,
  	"version_titulo_como_ajudar" varchar,
  	"version_descricao" jsonb,
  	"version_seo_titulo" varchar,
  	"version_seo_descricao" varchar,
  	"version_seo_imagem_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_areas_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"advogados_id" integer
  );
  
  CREATE TABLE "advogados_linguas" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_advogados_linguas",
  	"locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "advogados" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"ordem" numeric DEFAULT 100,
  	"escritorio_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_advogados_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "advogados_locales" (
  	"nome" varchar,
  	"slug" varchar,
  	"cargo" varchar,
  	"cedula" varchar,
  	"fotografia_id" integer,
  	"biografia" jsonb,
  	"linkedin" varchar,
  	"seo_titulo" varchar,
  	"seo_descricao" varchar,
  	"seo_imagem_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "advogados_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"escritorios_id" integer,
  	"areas_id" integer
  );
  
  CREATE TABLE "_advogados_v_version_linguas" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__advogados_v_version_linguas",
  	"locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_advogados_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_visivel" boolean DEFAULT true,
  	"version_ordem" numeric DEFAULT 100,
  	"version_escritorio_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__advogados_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__advogados_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_advogados_v_locales" (
  	"version_nome" varchar,
  	"version_slug" varchar,
  	"version_cargo" varchar,
  	"version_cedula" varchar,
  	"version_fotografia_id" integer,
  	"version_biografia" jsonb,
  	"version_linkedin" varchar,
  	"version_seo_titulo" varchar,
  	"version_seo_descricao" varchar,
  	"version_seo_imagem_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_advogados_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"escritorios_id" integer,
  	"areas_id" integer
  );
  
  CREATE TABLE "artigos_ligacoes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true
  );
  
  CREATE TABLE "artigos_ligacoes_locales" (
  	"texto" varchar,
  	"url" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "artigos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_artigos_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "artigos_locales" (
  	"titulo" varchar,
  	"slug" varchar,
  	"tipo" "enum_artigos_tipo",
  	"autor_id" integer,
  	"publicado_em" timestamp(3) with time zone,
  	"revisto_em" timestamp(3) with time zone,
  	"diploma" varchar,
  	"formato" "enum_artigos_formato",
  	"link_externo" varchar,
  	"fonte" varchar,
  	"resumo" varchar,
  	"imagem_id" integer,
  	"conteudo" jsonb,
  	"ficheiro_id" integer,
  	"seo_titulo" varchar,
  	"seo_descricao" varchar,
  	"seo_imagem_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "artigos_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"areas_id" integer
  );
  
  CREATE TABLE "_artigos_v_version_ligacoes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_artigos_v_version_ligacoes_locales" (
  	"texto" varchar,
  	"url" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_artigos_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_visivel" boolean DEFAULT true,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__artigos_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__artigos_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_artigos_v_locales" (
  	"version_titulo" varchar,
  	"version_slug" varchar,
  	"version_tipo" "enum__artigos_v_version_tipo",
  	"version_autor_id" integer,
  	"version_publicado_em" timestamp(3) with time zone,
  	"version_revisto_em" timestamp(3) with time zone,
  	"version_diploma" varchar,
  	"version_formato" "enum__artigos_v_version_formato",
  	"version_link_externo" varchar,
  	"version_fonte" varchar,
  	"version_resumo" varchar,
  	"version_imagem_id" integer,
  	"version_conteudo" jsonb,
  	"version_ficheiro_id" integer,
  	"version_seo_titulo" varchar,
  	"version_seo_descricao" varchar,
  	"version_seo_imagem_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_artigos_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"areas_id" integer
  );
  
  CREATE TABLE "agendamentos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"inicio" timestamp(3) with time zone,
  	"duracao" numeric DEFAULT 60,
  	"estado" "enum_agendamentos_estado" DEFAULT 'marcado' NOT NULL,
  	"area_id" integer,
  	"em_nome_de" "enum_agendamentos_em_nome_de",
  	"empresa" varchar,
  	"modalidade" "enum_agendamentos_modalidade" DEFAULT 'presencial' NOT NULL,
  	"escritorio_id" integer,
  	"data_preferida" timestamp(3) with time zone,
  	"periodo_preferido" "enum_agendamentos_periodo_preferido",
  	"origem" "enum_agendamentos_origem" DEFAULT 'site',
  	"advogado_id" integer,
  	"responsavel_id" integer,
  	"assunto" varchar,
  	"contraparte" varchar,
  	"nome" varchar NOT NULL,
  	"email" varchar,
  	"telefone" varchar,
  	"nif" varchar,
  	"consentimento_r_g_p_d" boolean DEFAULT false,
  	"notas" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"prefix" varchar DEFAULT 'media',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_cartao_url" varchar,
  	"sizes_cartao_width" numeric,
  	"sizes_cartao_height" numeric,
  	"sizes_cartao_mime_type" varchar,
  	"sizes_cartao_filesize" numeric,
  	"sizes_cartao_filename" varchar,
  	"sizes_largo_url" varchar,
  	"sizes_largo_width" numeric,
  	"sizes_largo_height" numeric,
  	"sizes_largo_mime_type" varchar,
  	"sizes_largo_filesize" numeric,
  	"sizes_largo_filename" varchar
  );
  
  CREATE TABLE "media_locales" (
  	"alt" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "escritorios" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "escritorios_locales" (
  	"nome" varchar,
  	"slug" varchar,
  	"morada" varchar,
  	"cidade" varchar,
  	"codigo_postal" varchar,
  	"telefone" varchar,
  	"telefone_alternativo" varchar,
  	"whatsapp" varchar,
  	"email" varchar,
  	"horario" varchar,
  	"rotulo_atendimento" varchar,
  	"fotografia_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_escritorios_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_visivel" boolean DEFAULT true,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_escritorios_v_locales" (
  	"version_nome" varchar,
  	"version_slug" varchar,
  	"version_morada" varchar,
  	"version_cidade" varchar,
  	"version_codigo_postal" varchar,
  	"version_telefone" varchar,
  	"version_telefone_alternativo" varchar,
  	"version_whatsapp" varchar,
  	"version_email" varchar,
  	"version_horario" varchar,
  	"version_rotulo_atendimento" varchar,
  	"version_fotografia_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "redirecionamentos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"de" varchar NOT NULL,
  	"para" varchar NOT NULL,
  	"tipo" "enum_redirecionamentos_tipo" DEFAULT '301',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "redes_sociais" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"ordem" numeric DEFAULT 100,
  	"rede" "enum_redes_sociais_rede",
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "redes_sociais_locales" (
  	"nome" varchar,
  	"endereco" varchar,
  	"icone_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_redes_sociais_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_visivel" boolean DEFAULT true,
  	"version_ordem" numeric DEFAULT 100,
  	"version_rede" "enum__redes_sociais_v_version_rede",
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_redes_sociais_v_locales" (
  	"version_nome" varchar,
  	"version_endereco" varchar,
  	"version_icone_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "documentos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar NOT NULL,
  	"proprietario_id" integer,
  	"notas" varchar,
  	"prefix" varchar DEFAULT 'documentos',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "documentos_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "users_modulos" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_users_modulos",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nome" varchar NOT NULL,
  	"perfil" "enum_users_perfil" DEFAULT 'advogado' NOT NULL,
  	"tipo" "enum_users_tipo" DEFAULT 'interno' NOT NULL,
  	"organizacao_id" integer NOT NULL,
  	"advogado_id" integer,
  	"acesso_backoffice" boolean DEFAULT false,
  	"sem_limite_menus" boolean DEFAULT false,
  	"ativo" boolean DEFAULT true,
  	"ultimo_login" timestamp(3) with time zone,
  	"google_sub" varchar,
  	"entra_oid" varchar,
  	"entra_tid" varchar,
  	"lawflow_sub" varchar,
  	"session_version" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "organizacoes_dominios_permitidos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"dominio" varchar NOT NULL
  );
  
  CREATE TABLE "organizacoes_emails_convidados" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL
  );
  
  CREATE TABLE "organizacoes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nome" varchar NOT NULL,
  	"tipo" "enum_organizacoes_tipo" DEFAULT 'escritorio' NOT NULL,
  	"entra_tenant_id" varchar,
  	"ativo" boolean DEFAULT true,
  	"permitir_login" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "rascunhos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"estado" "enum_rascunhos_estado" DEFAULT 'pendente' NOT NULL,
  	"titulo" varchar,
  	"colecao" "enum_rascunhos_colecao" NOT NULL,
  	"documento" varchar NOT NULL,
  	"novo" boolean,
  	"autor_id" integer,
  	"pedido_em" timestamp(3) with time zone,
  	"decidido_por_id" integer,
  	"decidido_em" timestamp(3) with time zone,
  	"alteracoes" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "registos_auditoria" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"evento" "enum_registos_auditoria_evento" NOT NULL,
  	"utilizador_id" integer,
  	"recurso" varchar,
  	"documento" varchar,
  	"detalhe" varchar,
  	"ip" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "opcoes_mensais" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nome" varchar NOT NULL,
  	"modulo" "enum_opcoes_mensais_modulo",
  	"preco_mensal" numeric NOT NULL,
  	"taxa_iva" numeric DEFAULT 23 NOT NULL,
  	"inicio" timestamp(3) with time zone NOT NULL,
  	"fim" timestamp(3) with time zone,
  	"estado" "enum_opcoes_mensais_estado" DEFAULT 'ativa' NOT NULL,
  	"notas" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cobrancas_linhas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"descricao" varchar NOT NULL,
  	"valor" numeric NOT NULL,
  	"taxa_iva" numeric DEFAULT 23 NOT NULL
  );
  
  CREATE TABLE "cobrancas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"periodo" varchar NOT NULL,
  	"subtotal" numeric,
  	"iva" numeric,
  	"total" numeric,
  	"estado" "enum_cobrancas_estado" DEFAULT 'por-emitir' NOT NULL,
  	"numero_fatura" varchar,
  	"data_emissao" timestamp(3) with time zone,
  	"data_pagamento" timestamp(3) with time zone,
  	"notas" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "traducoes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alvo" varchar NOT NULL,
  	"titulo" varchar,
  	"lingua" "enum_traducoes_lingua" NOT NULL,
  	"estado" "enum_traducoes_estado" NOT NULL,
  	"caracteres" numeric,
  	"traduzido_por_id" integer,
  	"traduzido_em" timestamp(3) with time zone,
  	"revisto_por_id" integer,
  	"revisto_em" timestamp(3) with time zone,
  	"aprovado_por_id" integer,
  	"aprovado_em" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"links_id" integer,
  	"paginas_id" integer,
  	"areas_id" integer,
  	"advogados_id" integer,
  	"artigos_id" integer,
  	"agendamentos_id" integer,
  	"media_id" integer,
  	"escritorios_id" integer,
  	"redirecionamentos_id" integer,
  	"redes_sociais_id" integer,
  	"documentos_id" integer,
  	"users_id" integer,
  	"organizacoes_id" integer,
  	"rascunhos_id" integer,
  	"registos_auditoria_id" integer,
  	"opcoes_mensais_id" integer,
  	"cobrancas_id" integer,
  	"traducoes_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "inicio_carrossel_imagens" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"imagem_id" integer,
  	"legenda" varchar
  );
  
  CREATE TABLE "inicio_noticias" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"texto" varchar,
  	"link" varchar
  );
  
  CREATE TABLE "inicio_confianca" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true
  );
  
  CREATE TABLE "inicio_confianca_locales" (
  	"numero" varchar,
  	"titulo" varchar,
  	"detalhe" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "inicio" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"logotipo_animado_visivel" boolean DEFAULT true,
  	"logotipo_animado_claro_id" integer,
  	"logotipo_animado_claro_u_r_l" varchar,
  	"logotipo_animado_id" integer,
  	"logotipo_animado_u_r_l" varchar,
  	"logotipo_velocidade" "enum_inicio_logotipo_velocidade" DEFAULT 'duracao' NOT NULL,
  	"logotipo_duracao" numeric DEFAULT 5,
  	"logotipo_em_loop" boolean DEFAULT false,
  	"segundo_logotipo_visivel" boolean DEFAULT true,
  	"segundo_logotipo_claro_id" integer,
  	"segundo_logotipo_escuro_id" integer,
  	"logotipos_espaco" numeric DEFAULT 0,
  	"destaque_visivel" boolean DEFAULT true,
  	"letra_titulo_tamanho" "enum_inicio_letra_titulo_tamanho" DEFAULT 'padrao',
  	"letra_titulo_fonte" "enum_inicio_letra_titulo_fonte" DEFAULT 'padrao',
  	"letra_titulo_espessura" "enum_inicio_letra_titulo_espessura" DEFAULT 'padrao',
  	"letra_titulo_italico" boolean DEFAULT false,
  	"letra_subtitulo_tamanho" "enum_inicio_letra_subtitulo_tamanho" DEFAULT 'padrao',
  	"letra_subtitulo_fonte" "enum_inicio_letra_subtitulo_fonte" DEFAULT 'padrao',
  	"letra_subtitulo_espessura" "enum_inicio_letra_subtitulo_espessura" DEFAULT 'padrao',
  	"letra_subtitulo_italico" boolean DEFAULT false,
  	"video_visivel" boolean DEFAULT true,
  	"imagem_transparencia" numeric DEFAULT 0,
  	"texto_transparencia" numeric DEFAULT 15,
  	"imagem_antes_do_video" boolean DEFAULT false,
  	"video_ocupa_destaque" boolean DEFAULT false,
  	"carrossel_ativo" boolean DEFAULT false,
  	"carrossel_intervalo" numeric DEFAULT 5,
  	"carrossel_ajuste" "enum_inicio_carrossel_ajuste" DEFAULT 'conter' NOT NULL,
  	"noticias_ativa" boolean DEFAULT false,
  	"noticias_limite_caracteres" numeric DEFAULT 1000,
  	"noticias_cor_fundo" varchar DEFAULT '#0d1624' NOT NULL,
  	"noticias_cor_texto" varchar DEFAULT '#d1d5db' NOT NULL,
  	"noticias_velocidade" "enum_inicio_noticias_velocidade" DEFAULT 'normal',
  	"confianca_visivel" boolean DEFAULT true,
  	"equipa_visivel" boolean DEFAULT true,
  	"distancias_topo_do_destaque" "enum_inicio_distancias_topo_do_destaque" DEFAULT 'padrao',
  	"distancias_etiqueta_para_titulo" "enum_inicio_distancias_etiqueta_para_titulo" DEFAULT 'padrao',
  	"distancias_titulo_para_subtitulo" "enum_inicio_distancias_titulo_para_subtitulo" DEFAULT 'padrao',
  	"distancias_subtitulo_para_botoes" "enum_inicio_distancias_subtitulo_para_botoes" DEFAULT 'padrao',
  	"distancias_fim_do_destaque" "enum_inicio_distancias_fim_do_destaque" DEFAULT 'padrao',
  	"distancias_destaque_para_faixa" "enum_inicio_distancias_destaque_para_faixa" DEFAULT 'padrao',
  	"distancias_faixa_para_equipa" "enum_inicio_distancias_faixa_para_equipa" DEFAULT 'padrao',
  	"distancias_equipa_titulo_para_cartoes" "enum_inicio_distancias_equipa_titulo_para_cartoes" DEFAULT 'padrao',
  	"distancias_equipa_para_rodape" "enum_inicio_distancias_equipa_para_rodape" DEFAULT 'padrao',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "inicio_locales" (
  	"kicker" varchar,
  	"titulo" varchar,
  	"subtitulo" varchar,
  	"video_id" integer,
  	"imagem_id" integer,
  	"video_u_r_l" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_inicio_v_version_carrossel_imagens" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"imagem_id" integer,
  	"legenda" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_inicio_v_version_noticias" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"texto" varchar,
  	"link" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_inicio_v_version_confianca" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_inicio_v_version_confianca_locales" (
  	"numero" varchar,
  	"titulo" varchar,
  	"detalhe" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_inicio_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_logotipo_animado_visivel" boolean DEFAULT true,
  	"version_logotipo_animado_claro_id" integer,
  	"version_logotipo_animado_claro_u_r_l" varchar,
  	"version_logotipo_animado_id" integer,
  	"version_logotipo_animado_u_r_l" varchar,
  	"version_logotipo_velocidade" "enum__inicio_v_version_logotipo_velocidade" DEFAULT 'duracao' NOT NULL,
  	"version_logotipo_duracao" numeric DEFAULT 5,
  	"version_logotipo_em_loop" boolean DEFAULT false,
  	"version_segundo_logotipo_visivel" boolean DEFAULT true,
  	"version_segundo_logotipo_claro_id" integer,
  	"version_segundo_logotipo_escuro_id" integer,
  	"version_logotipos_espaco" numeric DEFAULT 0,
  	"version_destaque_visivel" boolean DEFAULT true,
  	"version_letra_titulo_tamanho" "enum__inicio_v_version_letra_titulo_tamanho" DEFAULT 'padrao',
  	"version_letra_titulo_fonte" "enum__inicio_v_version_letra_titulo_fonte" DEFAULT 'padrao',
  	"version_letra_titulo_espessura" "enum__inicio_v_version_letra_titulo_espessura" DEFAULT 'padrao',
  	"version_letra_titulo_italico" boolean DEFAULT false,
  	"version_letra_subtitulo_tamanho" "enum__inicio_v_version_letra_subtitulo_tamanho" DEFAULT 'padrao',
  	"version_letra_subtitulo_fonte" "enum__inicio_v_version_letra_subtitulo_fonte" DEFAULT 'padrao',
  	"version_letra_subtitulo_espessura" "enum__inicio_v_version_letra_subtitulo_espessura" DEFAULT 'padrao',
  	"version_letra_subtitulo_italico" boolean DEFAULT false,
  	"version_video_visivel" boolean DEFAULT true,
  	"version_imagem_transparencia" numeric DEFAULT 0,
  	"version_texto_transparencia" numeric DEFAULT 15,
  	"version_imagem_antes_do_video" boolean DEFAULT false,
  	"version_video_ocupa_destaque" boolean DEFAULT false,
  	"version_carrossel_ativo" boolean DEFAULT false,
  	"version_carrossel_intervalo" numeric DEFAULT 5,
  	"version_carrossel_ajuste" "enum__inicio_v_version_carrossel_ajuste" DEFAULT 'conter' NOT NULL,
  	"version_noticias_ativa" boolean DEFAULT false,
  	"version_noticias_limite_caracteres" numeric DEFAULT 1000,
  	"version_noticias_cor_fundo" varchar DEFAULT '#0d1624' NOT NULL,
  	"version_noticias_cor_texto" varchar DEFAULT '#d1d5db' NOT NULL,
  	"version_noticias_velocidade" "enum__inicio_v_version_noticias_velocidade" DEFAULT 'normal',
  	"version_confianca_visivel" boolean DEFAULT true,
  	"version_equipa_visivel" boolean DEFAULT true,
  	"version_distancias_topo_do_destaque" "enum__inicio_v_version_distancias_topo_do_destaque" DEFAULT 'padrao',
  	"version_distancias_etiqueta_para_titulo" "enum__inicio_v_version_distancias_etiqueta_para_titulo" DEFAULT 'padrao',
  	"version_distancias_titulo_para_subtitulo" "enum__inicio_v_version_distancias_titulo_para_subtitulo" DEFAULT 'padrao',
  	"version_distancias_subtitulo_para_botoes" "enum__inicio_v_version_distancias_subtitulo_para_botoes" DEFAULT 'padrao',
  	"version_distancias_fim_do_destaque" "enum__inicio_v_version_distancias_fim_do_destaque" DEFAULT 'padrao',
  	"version_distancias_destaque_para_faixa" "enum__inicio_v_version_distancias_destaque_para_faixa" DEFAULT 'padrao',
  	"version_distancias_faixa_para_equipa" "enum__inicio_v_version_distancias_faixa_para_equipa" DEFAULT 'padrao',
  	"version_distancias_equipa_titulo_para_cartoes" "enum__inicio_v_version_distancias_equipa_titulo_para_cartoes" DEFAULT 'padrao',
  	"version_distancias_equipa_para_rodape" "enum__inicio_v_version_distancias_equipa_para_rodape" DEFAULT 'padrao',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_inicio_v_locales" (
  	"version_kicker" varchar,
  	"version_titulo" varchar,
  	"version_subtitulo" varchar,
  	"version_video_id" integer,
  	"version_imagem_id" integer,
  	"version_video_u_r_l" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "contactos_campos_extra" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titulo" varchar NOT NULL,
  	"tipo" "enum_contactos_campos_extra_tipo" DEFAULT 'linha',
  	"obrigatorio" boolean DEFAULT false
  );
  
  CREATE TABLE "pagina_contactos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"formulario_visivel" boolean DEFAULT true,
  	"migalhas_para_titulo" numeric DEFAULT 24,
  	"titulo_para_escritorios" numeric DEFAULT 32,
  	"escritorios_para_linha" numeric DEFAULT 64,
  	"linha_para_titulo_formulario" numeric DEFAULT 48,
  	"titulo_para_introducao" numeric DEFAULT 12,
  	"introducao_para_campos" numeric DEFAULT 32,
  	"mensagem_para_consentimento" numeric DEFAULT 24,
  	"consentimento_para_enviar" numeric DEFAULT 24,
  	"enviar_para_rodape" numeric DEFAULT 64,
  	"espessura_linha" numeric DEFAULT 1,
  	"canto_superior_esquerdo" numeric DEFAULT 4,
  	"canto_superior_direito" numeric DEFAULT 4,
  	"canto_inferior_direito" numeric DEFAULT 4,
  	"canto_inferior_esquerdo" numeric DEFAULT 4,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "pagina_contactos_locales" (
  	"titulo" varchar DEFAULT 'Envie-nos uma mensagem',
  	"introducao" varchar DEFAULT 'Responderemos com a maior brevidade possível. Não inclua no formulário dados sensíveis do seu caso.',
  	"mensagem_sucesso" varchar DEFAULT 'Obrigado. A sua mensagem foi enviada e responderemos com a maior brevidade possível.',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_contactos_campos_extra_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar NOT NULL,
  	"tipo" "enum__contactos_campos_extra_v_tipo" DEFAULT 'linha',
  	"obrigatorio" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pagina_contactos_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_visivel" boolean DEFAULT true,
  	"version_formulario_visivel" boolean DEFAULT true,
  	"version_migalhas_para_titulo" numeric DEFAULT 24,
  	"version_titulo_para_escritorios" numeric DEFAULT 32,
  	"version_escritorios_para_linha" numeric DEFAULT 64,
  	"version_linha_para_titulo_formulario" numeric DEFAULT 48,
  	"version_titulo_para_introducao" numeric DEFAULT 12,
  	"version_introducao_para_campos" numeric DEFAULT 32,
  	"version_mensagem_para_consentimento" numeric DEFAULT 24,
  	"version_consentimento_para_enviar" numeric DEFAULT 24,
  	"version_enviar_para_rodape" numeric DEFAULT 64,
  	"version_espessura_linha" numeric DEFAULT 1,
  	"version_canto_superior_esquerdo" numeric DEFAULT 4,
  	"version_canto_superior_direito" numeric DEFAULT 4,
  	"version_canto_inferior_direito" numeric DEFAULT 4,
  	"version_canto_inferior_esquerdo" numeric DEFAULT 4,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_pagina_contactos_v_locales" (
  	"version_titulo" varchar DEFAULT 'Envie-nos uma mensagem',
  	"version_introducao" varchar DEFAULT 'Responderemos com a maior brevidade possível. Não inclua no formulário dados sensíveis do seu caso.',
  	"version_mensagem_sucesso" varchar DEFAULT 'Obrigado. A sua mensagem foi enviada e responderemos com a maior brevidade possível.',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "emails_cc" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL
  );
  
  CREATE TABLE "emails_bcc" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL
  );
  
  CREATE TABLE "emails" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"email_principal" varchar,
  	"fornecedor" "enum_emails_fornecedor" DEFAULT 'smtp',
  	"smtp_servidor" varchar,
  	"smtp_porta" numeric DEFAULT 587,
  	"smtp_seguranca" "enum_emails_smtp_seguranca" DEFAULT 'starttls',
  	"smtp_autenticacao" boolean DEFAULT true,
  	"smtp_utilizador" varchar,
  	"smtp_palavra_passe" varchar,
  	"remetente" varchar,
  	"remetente_nome" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_emails_v_version_cc" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_emails_v_version_bcc" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_emails_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_email_principal" varchar,
  	"version_fornecedor" "enum__emails_v_version_fornecedor" DEFAULT 'smtp',
  	"version_smtp_servidor" varchar,
  	"version_smtp_porta" numeric DEFAULT 587,
  	"version_smtp_seguranca" "enum__emails_v_version_smtp_seguranca" DEFAULT 'starttls',
  	"version_smtp_autenticacao" boolean DEFAULT true,
  	"version_smtp_utilizador" varchar,
  	"version_smtp_palavra_passe" varchar,
  	"version_remetente" varchar,
  	"version_remetente_nome" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cabecalho" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"logotipo_visivel" boolean DEFAULT true,
  	"menu_visivel" boolean DEFAULT true,
  	"posicao_menu" "enum_cabecalho_posicao_menu" DEFAULT 'topo',
  	"contactos_visivel" boolean DEFAULT true,
  	"visite_nos_visivel" boolean DEFAULT true,
  	"estilo_barra" "enum_cabecalho_estilo_barra" DEFAULT 'classica',
  	"transparencia_barra" numeric DEFAULT 0,
  	"desfoque_barra" boolean DEFAULT true,
  	"menu_maiusculas" boolean DEFAULT false,
  	"pesquisa_visivel" boolean DEFAULT true,
  	"botao_marcar_visivel" boolean DEFAULT true,
  	"modos_cor" "enum_cabecalho_modos_cor" DEFAULT 'ambos',
  	"botao_tema_visivel" boolean DEFAULT true,
  	"idioma_visivel" boolean DEFAULT true,
  	"idiomas_visiveis_pt" boolean DEFAULT true,
  	"idiomas_visiveis_en" boolean DEFAULT true,
  	"idiomas_visiveis_fr" boolean DEFAULT true,
  	"idiomas_visiveis_es" boolean DEFAULT true,
  	"idiomas_visiveis_zh" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_cabecalho_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_logotipo_visivel" boolean DEFAULT true,
  	"version_menu_visivel" boolean DEFAULT true,
  	"version_posicao_menu" "enum__cabecalho_v_version_posicao_menu" DEFAULT 'topo',
  	"version_contactos_visivel" boolean DEFAULT true,
  	"version_visite_nos_visivel" boolean DEFAULT true,
  	"version_estilo_barra" "enum__cabecalho_v_version_estilo_barra" DEFAULT 'classica',
  	"version_transparencia_barra" numeric DEFAULT 0,
  	"version_desfoque_barra" boolean DEFAULT true,
  	"version_menu_maiusculas" boolean DEFAULT false,
  	"version_pesquisa_visivel" boolean DEFAULT true,
  	"version_botao_marcar_visivel" boolean DEFAULT true,
  	"version_modos_cor" "enum__cabecalho_v_version_modos_cor" DEFAULT 'ambos',
  	"version_botao_tema_visivel" boolean DEFAULT true,
  	"version_idioma_visivel" boolean DEFAULT true,
  	"version_idiomas_visiveis_pt" boolean DEFAULT true,
  	"version_idiomas_visiveis_en" boolean DEFAULT true,
  	"version_idiomas_visiveis_fr" boolean DEFAULT true,
  	"version_idiomas_visiveis_es" boolean DEFAULT true,
  	"version_idiomas_visiveis_zh" boolean DEFAULT true,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "marca" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"logotipo_id" integer,
  	"logotipo_escuro_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "marca_locales" (
  	"nome" varchar,
  	"favicon_id" integer,
  	"imagem_partilha_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_marca_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_logotipo_id" integer,
  	"version_logotipo_escuro_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_marca_v_locales" (
  	"version_nome" varchar,
  	"version_favicon_id" integer,
  	"version_imagem_partilha_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "tema" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"claro_fundo" varchar DEFAULT '#f8f9fa' NOT NULL,
  	"claro_superficie" varchar DEFAULT '#ffffff' NOT NULL,
  	"claro_texto" varchar DEFAULT '#162238' NOT NULL,
  	"claro_texto_corpo" varchar DEFAULT '#4a5568' NOT NULL,
  	"claro_botao" varchar DEFAULT '#202d4b' NOT NULL,
  	"claro_texto_botao" varchar DEFAULT '#ffffff' NOT NULL,
  	"claro_kicker" varchar DEFAULT '#5a4316' NOT NULL,
  	"escuro_fundo" varchar DEFAULT '#0d1624' NOT NULL,
  	"escuro_superficie" varchar DEFAULT '#141d32' NOT NULL,
  	"escuro_texto" varchar DEFAULT '#f0f1f2' NOT NULL,
  	"escuro_texto_corpo" varchar DEFAULT '#c5cad6' NOT NULL,
  	"escuro_botao" varchar DEFAULT '#b9c6ec' NOT NULL,
  	"escuro_texto_botao" varchar DEFAULT '#0a1835' NOT NULL,
  	"escuro_kicker" varchar DEFAULT '#c4a66e' NOT NULL,
  	"fonte_titulos" "enum_tema_fonte_titulos" DEFAULT 'source-serif-4' NOT NULL,
  	"fonte_texto" "enum_tema_fonte_texto" DEFAULT 'work-sans' NOT NULL,
  	"fonte_menu" "enum_tema_fonte_menu" DEFAULT 'texto' NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_tema_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_claro_fundo" varchar DEFAULT '#f8f9fa' NOT NULL,
  	"version_claro_superficie" varchar DEFAULT '#ffffff' NOT NULL,
  	"version_claro_texto" varchar DEFAULT '#162238' NOT NULL,
  	"version_claro_texto_corpo" varchar DEFAULT '#4a5568' NOT NULL,
  	"version_claro_botao" varchar DEFAULT '#202d4b' NOT NULL,
  	"version_claro_texto_botao" varchar DEFAULT '#ffffff' NOT NULL,
  	"version_claro_kicker" varchar DEFAULT '#5a4316' NOT NULL,
  	"version_escuro_fundo" varchar DEFAULT '#0d1624' NOT NULL,
  	"version_escuro_superficie" varchar DEFAULT '#141d32' NOT NULL,
  	"version_escuro_texto" varchar DEFAULT '#f0f1f2' NOT NULL,
  	"version_escuro_texto_corpo" varchar DEFAULT '#c5cad6' NOT NULL,
  	"version_escuro_botao" varchar DEFAULT '#b9c6ec' NOT NULL,
  	"version_escuro_texto_botao" varchar DEFAULT '#0a1835' NOT NULL,
  	"version_escuro_kicker" varchar DEFAULT '#c4a66e' NOT NULL,
  	"version_fonte_titulos" "enum__tema_v_version_fonte_titulos" DEFAULT 'source-serif-4' NOT NULL,
  	"version_fonte_texto" "enum__tema_v_version_fonte_texto" DEFAULT 'work-sans' NOT NULL,
  	"version_fonte_menu" "enum__tema_v_version_fonte_menu" DEFAULT 'texto' NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "botoes_especificos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"botao" "enum_botoes_especificos_botao" NOT NULL,
  	"forma" "enum_botoes_especificos_forma" DEFAULT 'padrao',
  	"espessura_borda" "enum_botoes_especificos_espessura_borda" DEFAULT 'padrao',
  	"efeito" "enum_botoes_especificos_efeito" DEFAULT 'padrao',
  	"cantos_superior_esquerdo" numeric DEFAULT 4,
  	"cantos_superior_direito" numeric DEFAULT 4,
  	"cantos_inferior_direito" numeric DEFAULT 4,
  	"cantos_inferior_esquerdo" numeric DEFAULT 4,
  	"cor_fundo" varchar,
  	"cor_texto" varchar,
  	"cor_borda" varchar
  );
  
  CREATE TABLE "botoes_personalizados" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nome" varchar NOT NULL,
  	"estilo" "enum_botoes_personalizados_estilo" DEFAULT 'principal' NOT NULL,
  	"link" varchar NOT NULL,
  	"forma" "enum_botoes_personalizados_forma" DEFAULT 'padrao',
  	"espessura_borda" "enum_botoes_personalizados_espessura_borda" DEFAULT 'padrao',
  	"efeito" "enum_botoes_personalizados_efeito" DEFAULT 'padrao',
  	"cantos_superior_esquerdo" numeric DEFAULT 4,
  	"cantos_superior_direito" numeric DEFAULT 4,
  	"cantos_inferior_direito" numeric DEFAULT 4,
  	"cantos_inferior_esquerdo" numeric DEFAULT 4,
  	"cor_fundo" varchar,
  	"cor_texto" varchar,
  	"cor_borda" varchar
  );
  
  CREATE TABLE "botoes_personalizados_locales" (
  	"texto" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "botoes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"todos_forma" "enum_botoes_todos_forma" DEFAULT 'padrao',
  	"todos_espessura_borda" "enum_botoes_todos_espessura_borda" DEFAULT 'padrao',
  	"todos_efeito" "enum_botoes_todos_efeito" DEFAULT 'padrao',
  	"todos_cantos_superior_esquerdo" numeric DEFAULT 4,
  	"todos_cantos_superior_direito" numeric DEFAULT 4,
  	"todos_cantos_inferior_direito" numeric DEFAULT 4,
  	"todos_cantos_inferior_esquerdo" numeric DEFAULT 4,
  	"principais_cor_fundo" varchar,
  	"principais_cor_texto" varchar,
  	"principais_cor_borda" varchar,
  	"secundarios_cor_fundo" varchar,
  	"secundarios_cor_texto" varchar,
  	"secundarios_cor_borda" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_botoes_v_version_especificos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"botao" "enum__botoes_v_version_especificos_botao" NOT NULL,
  	"forma" "enum__botoes_v_version_especificos_forma" DEFAULT 'padrao',
  	"espessura_borda" "enum__botoes_v_version_especificos_espessura_borda" DEFAULT 'padrao',
  	"efeito" "enum__botoes_v_version_especificos_efeito" DEFAULT 'padrao',
  	"cantos_superior_esquerdo" numeric DEFAULT 4,
  	"cantos_superior_direito" numeric DEFAULT 4,
  	"cantos_inferior_direito" numeric DEFAULT 4,
  	"cantos_inferior_esquerdo" numeric DEFAULT 4,
  	"cor_fundo" varchar,
  	"cor_texto" varchar,
  	"cor_borda" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_botoes_v_version_personalizados" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"nome" varchar NOT NULL,
  	"estilo" "enum__botoes_v_version_personalizados_estilo" DEFAULT 'principal' NOT NULL,
  	"link" varchar NOT NULL,
  	"forma" "enum__botoes_v_version_personalizados_forma" DEFAULT 'padrao',
  	"espessura_borda" "enum__botoes_v_version_personalizados_espessura_borda" DEFAULT 'padrao',
  	"efeito" "enum__botoes_v_version_personalizados_efeito" DEFAULT 'padrao',
  	"cantos_superior_esquerdo" numeric DEFAULT 4,
  	"cantos_superior_direito" numeric DEFAULT 4,
  	"cantos_inferior_direito" numeric DEFAULT 4,
  	"cantos_inferior_esquerdo" numeric DEFAULT 4,
  	"cor_fundo" varchar,
  	"cor_texto" varchar,
  	"cor_borda" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_botoes_v_version_personalizados_locales" (
  	"texto" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_botoes_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_todos_forma" "enum__botoes_v_version_todos_forma" DEFAULT 'padrao',
  	"version_todos_espessura_borda" "enum__botoes_v_version_todos_espessura_borda" DEFAULT 'padrao',
  	"version_todos_efeito" "enum__botoes_v_version_todos_efeito" DEFAULT 'padrao',
  	"version_todos_cantos_superior_esquerdo" numeric DEFAULT 4,
  	"version_todos_cantos_superior_direito" numeric DEFAULT 4,
  	"version_todos_cantos_inferior_direito" numeric DEFAULT 4,
  	"version_todos_cantos_inferior_esquerdo" numeric DEFAULT 4,
  	"version_principais_cor_fundo" varchar,
  	"version_principais_cor_texto" varchar,
  	"version_principais_cor_borda" varchar,
  	"version_secundarios_cor_fundo" varchar,
  	"version_secundarios_cor_texto" varchar,
  	"version_secundarios_cor_borda" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "fundo" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "fundo_locales" (
  	"visivel" boolean,
  	"tipo" "enum_fundo_tipo",
  	"cor_claro" varchar,
  	"cor_escuro" varchar,
  	"fotografia_id" integer,
  	"video_id" integer,
  	"video_u_r_l" varchar,
  	"capa_video_id" integer,
  	"video_no_telemovel" boolean,
  	"todo_o_site" boolean,
  	"ajuste" "enum_fundo_ajuste",
  	"posicao" "enum_fundo_posicao",
  	"veu_topo" numeric,
  	"veu" numeric,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_fundo_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_fundo_v_locales" (
  	"version_visivel" boolean,
  	"version_tipo" "enum__fundo_v_version_tipo",
  	"version_cor_claro" varchar,
  	"version_cor_escuro" varchar,
  	"version_fotografia_id" integer,
  	"version_video_id" integer,
  	"version_video_u_r_l" varchar,
  	"version_capa_video_id" integer,
  	"version_video_no_telemovel" boolean,
  	"version_todo_o_site" boolean,
  	"version_ajuste" "enum__fundo_v_version_ajuste",
  	"version_posicao" "enum__fundo_v_version_posicao",
  	"version_veu_topo" numeric,
  	"version_veu" numeric,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "rodape_logotipos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"nome" varchar NOT NULL,
  	"claro_id" integer,
  	"escuro_id" integer,
  	"link" varchar
  );
  
  CREATE TABLE "rodape" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"redes_visiveis" boolean DEFAULT true,
  	"fundo_tipo" "enum_rodape_fundo_tipo" DEFAULT 'tema',
  	"fundo_cor_claro" varchar,
  	"fundo_cor_escuro" varchar,
  	"fundo_fotografia_id" integer,
  	"fundo_posicao" "enum_rodape_fundo_posicao" DEFAULT 'centro',
  	"fundo_veu" numeric DEFAULT 40,
  	"logotipos_visiveis" boolean DEFAULT true,
  	"espacamento_logotipos" numeric DEFAULT 32,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "rodape_locales" (
  	"titulo_redes_sociais" varchar,
  	"titulo" varchar DEFAULT 'Chegue até nós',
  	"telefone_geral" varchar,
  	"email_geral" varchar,
  	"whatsapp" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_rodape_v_version_logotipos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"visivel" boolean DEFAULT true,
  	"nome" varchar NOT NULL,
  	"claro_id" integer,
  	"escuro_id" integer,
  	"link" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_rodape_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_visivel" boolean DEFAULT true,
  	"version_redes_visiveis" boolean DEFAULT true,
  	"version_fundo_tipo" "enum__rodape_v_version_fundo_tipo" DEFAULT 'tema',
  	"version_fundo_cor_claro" varchar,
  	"version_fundo_cor_escuro" varchar,
  	"version_fundo_fotografia_id" integer,
  	"version_fundo_posicao" "enum__rodape_v_version_fundo_posicao" DEFAULT 'centro',
  	"version_fundo_veu" numeric DEFAULT 40,
  	"version_logotipos_visiveis" boolean DEFAULT true,
  	"version_espacamento_logotipos" numeric DEFAULT 32,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_rodape_v_locales" (
  	"version_titulo_redes_sociais" varchar,
  	"version_titulo" varchar DEFAULT 'Chegue até nós',
  	"version_telefone_geral" varchar,
  	"version_email_geral" varchar,
  	"version_whatsapp" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "idiomas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"pt" boolean DEFAULT true,
  	"en" boolean DEFAULT false,
  	"fr" boolean DEFAULT false,
  	"es" boolean DEFAULT false,
  	"zh" boolean DEFAULT false,
  	"variant_chines" "enum_idiomas_variant_chines",
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_idiomas_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_pt" boolean DEFAULT true,
  	"version_en" boolean DEFAULT false,
  	"version_fr" boolean DEFAULT false,
  	"version_es" boolean DEFAULT false,
  	"version_zh" boolean DEFAULT false,
  	"version_variant_chines" "enum__idiomas_v_version_variant_chines",
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "textos_site" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "textos_site_locales" (
  	"comum" jsonb,
  	"linguas" jsonb,
  	"tema" jsonb,
  	"menu" jsonb,
  	"rodape" jsonb,
  	"pesquisa" jsonb,
  	"media" jsonb,
  	"inicio" jsonb,
  	"equipa" jsonb,
  	"areas" jsonb,
  	"artigos" jsonb,
  	"contactos" jsonb,
  	"mapa" jsonb,
  	"erros" jsonb,
  	"juridico" jsonb,
  	"formulario" jsonb,
  	"assistente" jsonb,
  	"agendamento" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_textos_site_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_textos_site_v_locales" (
  	"version_comum" jsonb,
  	"version_linguas" jsonb,
  	"version_tema" jsonb,
  	"version_menu" jsonb,
  	"version_rodape" jsonb,
  	"version_pesquisa" jsonb,
  	"version_media" jsonb,
  	"version_inicio" jsonb,
  	"version_equipa" jsonb,
  	"version_areas" jsonb,
  	"version_artigos" jsonb,
  	"version_contactos" jsonb,
  	"version_mapa" jsonb,
  	"version_erros" jsonb,
  	"version_juridico" jsonb,
  	"version_formulario" jsonb,
  	"version_assistente" jsonb,
  	"version_agendamento" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "plataforma" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"plano" "enum_plataforma_plano" DEFAULT 'basico' NOT NULL,
  	"limite_menu_topo" numeric DEFAULT 5 NOT NULL,
  	"modulos_menus" boolean DEFAULT false,
  	"modulos_equipa" boolean DEFAULT false,
  	"modulos_areas" boolean DEFAULT false,
  	"modulos_artigos" boolean DEFAULT false,
  	"modulos_agendamento" boolean DEFAULT false,
  	"modulos_pagamentos" boolean DEFAULT false,
  	"modulos_media" boolean DEFAULT false,
  	"modulos_escritorios" boolean DEFAULT false,
  	"modulos_links" boolean DEFAULT false,
  	"modulos_redirecionamentos" boolean DEFAULT false,
  	"modulos_redes_sociais" boolean DEFAULT false,
  	"modulos_cabecalho" boolean DEFAULT false,
  	"modulos_rodape" boolean DEFAULT false,
  	"modulos_emails" boolean DEFAULT false,
  	"modulos_marca" boolean DEFAULT false,
  	"modulos_tema" boolean DEFAULT false,
  	"modulos_idiomas" boolean DEFAULT false,
  	"modulos_assistente" boolean DEFAULT false,
  	"modulos_pesquisa" boolean DEFAULT false,
  	"modulos_area_reservada" boolean DEFAULT false,
  	"modulos_utilizadores" boolean DEFAULT false,
  	"modulos_rascunhos" boolean DEFAULT false,
  	"modulos_auditoria" boolean DEFAULT false,
  	"modulos_faturacao" boolean DEFAULT false,
  	"lawflow_escritorio" varchar,
  	"notas" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_plataforma_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_plano" "enum__plataforma_v_version_plano" DEFAULT 'basico' NOT NULL,
  	"version_limite_menu_topo" numeric DEFAULT 5 NOT NULL,
  	"version_modulos_menus" boolean DEFAULT false,
  	"version_modulos_equipa" boolean DEFAULT false,
  	"version_modulos_areas" boolean DEFAULT false,
  	"version_modulos_artigos" boolean DEFAULT false,
  	"version_modulos_agendamento" boolean DEFAULT false,
  	"version_modulos_pagamentos" boolean DEFAULT false,
  	"version_modulos_media" boolean DEFAULT false,
  	"version_modulos_escritorios" boolean DEFAULT false,
  	"version_modulos_links" boolean DEFAULT false,
  	"version_modulos_redirecionamentos" boolean DEFAULT false,
  	"version_modulos_redes_sociais" boolean DEFAULT false,
  	"version_modulos_cabecalho" boolean DEFAULT false,
  	"version_modulos_rodape" boolean DEFAULT false,
  	"version_modulos_emails" boolean DEFAULT false,
  	"version_modulos_marca" boolean DEFAULT false,
  	"version_modulos_tema" boolean DEFAULT false,
  	"version_modulos_idiomas" boolean DEFAULT false,
  	"version_modulos_assistente" boolean DEFAULT false,
  	"version_modulos_pesquisa" boolean DEFAULT false,
  	"version_modulos_area_reservada" boolean DEFAULT false,
  	"version_modulos_utilizadores" boolean DEFAULT false,
  	"version_modulos_rascunhos" boolean DEFAULT false,
  	"version_modulos_auditoria" boolean DEFAULT false,
  	"version_modulos_faturacao" boolean DEFAULT false,
  	"version_lawflow_escritorio" varchar,
  	"version_notas" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "links_locais" ADD CONSTRAINT "links_locais_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "links_locales" ADD CONSTRAINT "links_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_links_v_version_locais" ADD CONSTRAINT "_links_v_version_locais_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_links_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_links_v" ADD CONSTRAINT "_links_v_parent_id_links_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."links"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_links_v_locales" ADD CONSTRAINT "_links_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_links_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "paginas_traducoes_revistas" ADD CONSTRAINT "paginas_traducoes_revistas_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."paginas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "paginas_blocks_texto" ADD CONSTRAINT "paginas_blocks_texto_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."paginas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "paginas_blocks_imagem" ADD CONSTRAINT "paginas_blocks_imagem_imagem_id_media_id_fk" FOREIGN KEY ("imagem_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "paginas_blocks_imagem" ADD CONSTRAINT "paginas_blocks_imagem_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."paginas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "paginas_blocks_chamada" ADD CONSTRAINT "paginas_blocks_chamada_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."paginas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "paginas_blocks_faq_itens" ADD CONSTRAINT "paginas_blocks_faq_itens_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."paginas_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "paginas_blocks_faq" ADD CONSTRAINT "paginas_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."paginas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "paginas_locales" ADD CONSTRAINT "paginas_locales_seo_imagem_id_media_id_fk" FOREIGN KEY ("seo_imagem_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "paginas_locales" ADD CONSTRAINT "paginas_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."paginas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_paginas_v_version_traducoes_revistas" ADD CONSTRAINT "_paginas_v_version_traducoes_revistas_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_paginas_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_paginas_v_blocks_texto" ADD CONSTRAINT "_paginas_v_blocks_texto_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_paginas_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_paginas_v_blocks_imagem" ADD CONSTRAINT "_paginas_v_blocks_imagem_imagem_id_media_id_fk" FOREIGN KEY ("imagem_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_paginas_v_blocks_imagem" ADD CONSTRAINT "_paginas_v_blocks_imagem_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_paginas_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_paginas_v_blocks_chamada" ADD CONSTRAINT "_paginas_v_blocks_chamada_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_paginas_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_paginas_v_blocks_faq_itens" ADD CONSTRAINT "_paginas_v_blocks_faq_itens_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_paginas_v_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_paginas_v_blocks_faq" ADD CONSTRAINT "_paginas_v_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_paginas_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_paginas_v" ADD CONSTRAINT "_paginas_v_parent_id_paginas_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."paginas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_paginas_v_locales" ADD CONSTRAINT "_paginas_v_locales_version_seo_imagem_id_media_id_fk" FOREIGN KEY ("version_seo_imagem_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_paginas_v_locales" ADD CONSTRAINT "_paginas_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_paginas_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "areas_subareas" ADD CONSTRAINT "areas_subareas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."areas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "areas_faq" ADD CONSTRAINT "areas_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."areas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "areas_locales" ADD CONSTRAINT "areas_locales_seo_imagem_id_media_id_fk" FOREIGN KEY ("seo_imagem_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "areas_locales" ADD CONSTRAINT "areas_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."areas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "areas_rels" ADD CONSTRAINT "areas_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."areas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "areas_rels" ADD CONSTRAINT "areas_rels_advogados_fk" FOREIGN KEY ("advogados_id") REFERENCES "public"."advogados"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_areas_v_version_subareas" ADD CONSTRAINT "_areas_v_version_subareas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_areas_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_areas_v_version_faq" ADD CONSTRAINT "_areas_v_version_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_areas_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_areas_v" ADD CONSTRAINT "_areas_v_parent_id_areas_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."areas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_areas_v_locales" ADD CONSTRAINT "_areas_v_locales_version_seo_imagem_id_media_id_fk" FOREIGN KEY ("version_seo_imagem_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_areas_v_locales" ADD CONSTRAINT "_areas_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_areas_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_areas_v_rels" ADD CONSTRAINT "_areas_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_areas_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_areas_v_rels" ADD CONSTRAINT "_areas_v_rels_advogados_fk" FOREIGN KEY ("advogados_id") REFERENCES "public"."advogados"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "advogados_linguas" ADD CONSTRAINT "advogados_linguas_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."advogados"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "advogados" ADD CONSTRAINT "advogados_escritorio_id_escritorios_id_fk" FOREIGN KEY ("escritorio_id") REFERENCES "public"."escritorios"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "advogados_locales" ADD CONSTRAINT "advogados_locales_fotografia_id_media_id_fk" FOREIGN KEY ("fotografia_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "advogados_locales" ADD CONSTRAINT "advogados_locales_seo_imagem_id_media_id_fk" FOREIGN KEY ("seo_imagem_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "advogados_locales" ADD CONSTRAINT "advogados_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."advogados"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "advogados_rels" ADD CONSTRAINT "advogados_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."advogados"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "advogados_rels" ADD CONSTRAINT "advogados_rels_escritorios_fk" FOREIGN KEY ("escritorios_id") REFERENCES "public"."escritorios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "advogados_rels" ADD CONSTRAINT "advogados_rels_areas_fk" FOREIGN KEY ("areas_id") REFERENCES "public"."areas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_advogados_v_version_linguas" ADD CONSTRAINT "_advogados_v_version_linguas_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_advogados_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_advogados_v" ADD CONSTRAINT "_advogados_v_parent_id_advogados_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."advogados"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_advogados_v" ADD CONSTRAINT "_advogados_v_version_escritorio_id_escritorios_id_fk" FOREIGN KEY ("version_escritorio_id") REFERENCES "public"."escritorios"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_advogados_v_locales" ADD CONSTRAINT "_advogados_v_locales_version_fotografia_id_media_id_fk" FOREIGN KEY ("version_fotografia_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_advogados_v_locales" ADD CONSTRAINT "_advogados_v_locales_version_seo_imagem_id_media_id_fk" FOREIGN KEY ("version_seo_imagem_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_advogados_v_locales" ADD CONSTRAINT "_advogados_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_advogados_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_advogados_v_rels" ADD CONSTRAINT "_advogados_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_advogados_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_advogados_v_rels" ADD CONSTRAINT "_advogados_v_rels_escritorios_fk" FOREIGN KEY ("escritorios_id") REFERENCES "public"."escritorios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_advogados_v_rels" ADD CONSTRAINT "_advogados_v_rels_areas_fk" FOREIGN KEY ("areas_id") REFERENCES "public"."areas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "artigos_ligacoes" ADD CONSTRAINT "artigos_ligacoes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."artigos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "artigos_ligacoes_locales" ADD CONSTRAINT "artigos_ligacoes_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."artigos_ligacoes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "artigos_locales" ADD CONSTRAINT "artigos_locales_autor_id_advogados_id_fk" FOREIGN KEY ("autor_id") REFERENCES "public"."advogados"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "artigos_locales" ADD CONSTRAINT "artigos_locales_imagem_id_media_id_fk" FOREIGN KEY ("imagem_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "artigos_locales" ADD CONSTRAINT "artigos_locales_ficheiro_id_media_id_fk" FOREIGN KEY ("ficheiro_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "artigos_locales" ADD CONSTRAINT "artigos_locales_seo_imagem_id_media_id_fk" FOREIGN KEY ("seo_imagem_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "artigos_locales" ADD CONSTRAINT "artigos_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."artigos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "artigos_rels" ADD CONSTRAINT "artigos_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."artigos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "artigos_rels" ADD CONSTRAINT "artigos_rels_areas_fk" FOREIGN KEY ("areas_id") REFERENCES "public"."areas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_artigos_v_version_ligacoes" ADD CONSTRAINT "_artigos_v_version_ligacoes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_artigos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_artigos_v_version_ligacoes_locales" ADD CONSTRAINT "_artigos_v_version_ligacoes_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_artigos_v_version_ligacoes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_artigos_v" ADD CONSTRAINT "_artigos_v_parent_id_artigos_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."artigos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_artigos_v_locales" ADD CONSTRAINT "_artigos_v_locales_version_autor_id_advogados_id_fk" FOREIGN KEY ("version_autor_id") REFERENCES "public"."advogados"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_artigos_v_locales" ADD CONSTRAINT "_artigos_v_locales_version_imagem_id_media_id_fk" FOREIGN KEY ("version_imagem_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_artigos_v_locales" ADD CONSTRAINT "_artigos_v_locales_version_ficheiro_id_media_id_fk" FOREIGN KEY ("version_ficheiro_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_artigos_v_locales" ADD CONSTRAINT "_artigos_v_locales_version_seo_imagem_id_media_id_fk" FOREIGN KEY ("version_seo_imagem_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_artigos_v_locales" ADD CONSTRAINT "_artigos_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_artigos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_artigos_v_rels" ADD CONSTRAINT "_artigos_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_artigos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_artigos_v_rels" ADD CONSTRAINT "_artigos_v_rels_areas_fk" FOREIGN KEY ("areas_id") REFERENCES "public"."areas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "agendamentos" ADD CONSTRAINT "agendamentos_area_id_areas_id_fk" FOREIGN KEY ("area_id") REFERENCES "public"."areas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "agendamentos" ADD CONSTRAINT "agendamentos_escritorio_id_escritorios_id_fk" FOREIGN KEY ("escritorio_id") REFERENCES "public"."escritorios"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "agendamentos" ADD CONSTRAINT "agendamentos_advogado_id_advogados_id_fk" FOREIGN KEY ("advogado_id") REFERENCES "public"."advogados"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "agendamentos" ADD CONSTRAINT "agendamentos_responsavel_id_users_id_fk" FOREIGN KEY ("responsavel_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "media_locales" ADD CONSTRAINT "media_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "escritorios_locales" ADD CONSTRAINT "escritorios_locales_fotografia_id_media_id_fk" FOREIGN KEY ("fotografia_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "escritorios_locales" ADD CONSTRAINT "escritorios_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."escritorios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_escritorios_v" ADD CONSTRAINT "_escritorios_v_parent_id_escritorios_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."escritorios"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_escritorios_v_locales" ADD CONSTRAINT "_escritorios_v_locales_version_fotografia_id_media_id_fk" FOREIGN KEY ("version_fotografia_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_escritorios_v_locales" ADD CONSTRAINT "_escritorios_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_escritorios_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redes_sociais_locales" ADD CONSTRAINT "redes_sociais_locales_icone_id_media_id_fk" FOREIGN KEY ("icone_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "redes_sociais_locales" ADD CONSTRAINT "redes_sociais_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."redes_sociais"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_redes_sociais_v" ADD CONSTRAINT "_redes_sociais_v_parent_id_redes_sociais_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."redes_sociais"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_redes_sociais_v_locales" ADD CONSTRAINT "_redes_sociais_v_locales_version_icone_id_media_id_fk" FOREIGN KEY ("version_icone_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_redes_sociais_v_locales" ADD CONSTRAINT "_redes_sociais_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_redes_sociais_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documentos" ADD CONSTRAINT "documentos_proprietario_id_users_id_fk" FOREIGN KEY ("proprietario_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "documentos_rels" ADD CONSTRAINT "documentos_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documentos_rels" ADD CONSTRAINT "documentos_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_modulos" ADD CONSTRAINT "users_modulos_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users" ADD CONSTRAINT "users_organizacao_id_organizacoes_id_fk" FOREIGN KEY ("organizacao_id") REFERENCES "public"."organizacoes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users" ADD CONSTRAINT "users_advogado_id_advogados_id_fk" FOREIGN KEY ("advogado_id") REFERENCES "public"."advogados"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "organizacoes_dominios_permitidos" ADD CONSTRAINT "organizacoes_dominios_permitidos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."organizacoes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "organizacoes_emails_convidados" ADD CONSTRAINT "organizacoes_emails_convidados_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."organizacoes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rascunhos" ADD CONSTRAINT "rascunhos_autor_id_users_id_fk" FOREIGN KEY ("autor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "rascunhos" ADD CONSTRAINT "rascunhos_decidido_por_id_users_id_fk" FOREIGN KEY ("decidido_por_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "registos_auditoria" ADD CONSTRAINT "registos_auditoria_utilizador_id_users_id_fk" FOREIGN KEY ("utilizador_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cobrancas_linhas" ADD CONSTRAINT "cobrancas_linhas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."cobrancas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "traducoes" ADD CONSTRAINT "traducoes_traduzido_por_id_users_id_fk" FOREIGN KEY ("traduzido_por_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "traducoes" ADD CONSTRAINT "traducoes_revisto_por_id_users_id_fk" FOREIGN KEY ("revisto_por_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "traducoes" ADD CONSTRAINT "traducoes_aprovado_por_id_users_id_fk" FOREIGN KEY ("aprovado_por_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_links_fk" FOREIGN KEY ("links_id") REFERENCES "public"."links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_paginas_fk" FOREIGN KEY ("paginas_id") REFERENCES "public"."paginas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_areas_fk" FOREIGN KEY ("areas_id") REFERENCES "public"."areas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_advogados_fk" FOREIGN KEY ("advogados_id") REFERENCES "public"."advogados"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_artigos_fk" FOREIGN KEY ("artigos_id") REFERENCES "public"."artigos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_agendamentos_fk" FOREIGN KEY ("agendamentos_id") REFERENCES "public"."agendamentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_escritorios_fk" FOREIGN KEY ("escritorios_id") REFERENCES "public"."escritorios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_redirecionamentos_fk" FOREIGN KEY ("redirecionamentos_id") REFERENCES "public"."redirecionamentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_redes_sociais_fk" FOREIGN KEY ("redes_sociais_id") REFERENCES "public"."redes_sociais"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_documentos_fk" FOREIGN KEY ("documentos_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_organizacoes_fk" FOREIGN KEY ("organizacoes_id") REFERENCES "public"."organizacoes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_rascunhos_fk" FOREIGN KEY ("rascunhos_id") REFERENCES "public"."rascunhos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_registos_auditoria_fk" FOREIGN KEY ("registos_auditoria_id") REFERENCES "public"."registos_auditoria"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_opcoes_mensais_fk" FOREIGN KEY ("opcoes_mensais_id") REFERENCES "public"."opcoes_mensais"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_cobrancas_fk" FOREIGN KEY ("cobrancas_id") REFERENCES "public"."cobrancas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_traducoes_fk" FOREIGN KEY ("traducoes_id") REFERENCES "public"."traducoes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "inicio_carrossel_imagens" ADD CONSTRAINT "inicio_carrossel_imagens_imagem_id_media_id_fk" FOREIGN KEY ("imagem_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "inicio_carrossel_imagens" ADD CONSTRAINT "inicio_carrossel_imagens_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."inicio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "inicio_noticias" ADD CONSTRAINT "inicio_noticias_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."inicio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "inicio_confianca" ADD CONSTRAINT "inicio_confianca_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."inicio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "inicio_confianca_locales" ADD CONSTRAINT "inicio_confianca_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."inicio_confianca"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "inicio" ADD CONSTRAINT "inicio_logotipo_animado_claro_id_media_id_fk" FOREIGN KEY ("logotipo_animado_claro_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "inicio" ADD CONSTRAINT "inicio_logotipo_animado_id_media_id_fk" FOREIGN KEY ("logotipo_animado_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "inicio" ADD CONSTRAINT "inicio_segundo_logotipo_claro_id_media_id_fk" FOREIGN KEY ("segundo_logotipo_claro_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "inicio" ADD CONSTRAINT "inicio_segundo_logotipo_escuro_id_media_id_fk" FOREIGN KEY ("segundo_logotipo_escuro_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "inicio_locales" ADD CONSTRAINT "inicio_locales_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "inicio_locales" ADD CONSTRAINT "inicio_locales_imagem_id_media_id_fk" FOREIGN KEY ("imagem_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "inicio_locales" ADD CONSTRAINT "inicio_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."inicio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_inicio_v_version_carrossel_imagens" ADD CONSTRAINT "_inicio_v_version_carrossel_imagens_imagem_id_media_id_fk" FOREIGN KEY ("imagem_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_inicio_v_version_carrossel_imagens" ADD CONSTRAINT "_inicio_v_version_carrossel_imagens_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_inicio_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_inicio_v_version_noticias" ADD CONSTRAINT "_inicio_v_version_noticias_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_inicio_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_inicio_v_version_confianca" ADD CONSTRAINT "_inicio_v_version_confianca_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_inicio_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_inicio_v_version_confianca_locales" ADD CONSTRAINT "_inicio_v_version_confianca_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_inicio_v_version_confianca"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_inicio_v" ADD CONSTRAINT "_inicio_v_version_logotipo_animado_claro_id_media_id_fk" FOREIGN KEY ("version_logotipo_animado_claro_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_inicio_v" ADD CONSTRAINT "_inicio_v_version_logotipo_animado_id_media_id_fk" FOREIGN KEY ("version_logotipo_animado_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_inicio_v" ADD CONSTRAINT "_inicio_v_version_segundo_logotipo_claro_id_media_id_fk" FOREIGN KEY ("version_segundo_logotipo_claro_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_inicio_v" ADD CONSTRAINT "_inicio_v_version_segundo_logotipo_escuro_id_media_id_fk" FOREIGN KEY ("version_segundo_logotipo_escuro_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_inicio_v_locales" ADD CONSTRAINT "_inicio_v_locales_version_video_id_media_id_fk" FOREIGN KEY ("version_video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_inicio_v_locales" ADD CONSTRAINT "_inicio_v_locales_version_imagem_id_media_id_fk" FOREIGN KEY ("version_imagem_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_inicio_v_locales" ADD CONSTRAINT "_inicio_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_inicio_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "contactos_campos_extra" ADD CONSTRAINT "contactos_campos_extra_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pagina_contactos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pagina_contactos_locales" ADD CONSTRAINT "pagina_contactos_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pagina_contactos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_contactos_campos_extra_v" ADD CONSTRAINT "_contactos_campos_extra_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pagina_contactos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pagina_contactos_v_locales" ADD CONSTRAINT "_pagina_contactos_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pagina_contactos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "emails_cc" ADD CONSTRAINT "emails_cc_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."emails"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "emails_bcc" ADD CONSTRAINT "emails_bcc_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."emails"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_emails_v_version_cc" ADD CONSTRAINT "_emails_v_version_cc_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_emails_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_emails_v_version_bcc" ADD CONSTRAINT "_emails_v_version_bcc_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_emails_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "marca" ADD CONSTRAINT "marca_logotipo_id_media_id_fk" FOREIGN KEY ("logotipo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "marca" ADD CONSTRAINT "marca_logotipo_escuro_id_media_id_fk" FOREIGN KEY ("logotipo_escuro_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "marca_locales" ADD CONSTRAINT "marca_locales_favicon_id_media_id_fk" FOREIGN KEY ("favicon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "marca_locales" ADD CONSTRAINT "marca_locales_imagem_partilha_id_media_id_fk" FOREIGN KEY ("imagem_partilha_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "marca_locales" ADD CONSTRAINT "marca_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."marca"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_marca_v" ADD CONSTRAINT "_marca_v_version_logotipo_id_media_id_fk" FOREIGN KEY ("version_logotipo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_marca_v" ADD CONSTRAINT "_marca_v_version_logotipo_escuro_id_media_id_fk" FOREIGN KEY ("version_logotipo_escuro_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_marca_v_locales" ADD CONSTRAINT "_marca_v_locales_version_favicon_id_media_id_fk" FOREIGN KEY ("version_favicon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_marca_v_locales" ADD CONSTRAINT "_marca_v_locales_version_imagem_partilha_id_media_id_fk" FOREIGN KEY ("version_imagem_partilha_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_marca_v_locales" ADD CONSTRAINT "_marca_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_marca_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "botoes_especificos" ADD CONSTRAINT "botoes_especificos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."botoes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "botoes_personalizados" ADD CONSTRAINT "botoes_personalizados_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."botoes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "botoes_personalizados_locales" ADD CONSTRAINT "botoes_personalizados_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."botoes_personalizados"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_botoes_v_version_especificos" ADD CONSTRAINT "_botoes_v_version_especificos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_botoes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_botoes_v_version_personalizados" ADD CONSTRAINT "_botoes_v_version_personalizados_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_botoes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_botoes_v_version_personalizados_locales" ADD CONSTRAINT "_botoes_v_version_personalizados_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_botoes_v_version_personalizados"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fundo_locales" ADD CONSTRAINT "fundo_locales_fotografia_id_media_id_fk" FOREIGN KEY ("fotografia_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fundo_locales" ADD CONSTRAINT "fundo_locales_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fundo_locales" ADD CONSTRAINT "fundo_locales_capa_video_id_media_id_fk" FOREIGN KEY ("capa_video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fundo_locales" ADD CONSTRAINT "fundo_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."fundo"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_fundo_v_locales" ADD CONSTRAINT "_fundo_v_locales_version_fotografia_id_media_id_fk" FOREIGN KEY ("version_fotografia_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_fundo_v_locales" ADD CONSTRAINT "_fundo_v_locales_version_video_id_media_id_fk" FOREIGN KEY ("version_video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_fundo_v_locales" ADD CONSTRAINT "_fundo_v_locales_version_capa_video_id_media_id_fk" FOREIGN KEY ("version_capa_video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_fundo_v_locales" ADD CONSTRAINT "_fundo_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_fundo_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rodape_logotipos" ADD CONSTRAINT "rodape_logotipos_claro_id_media_id_fk" FOREIGN KEY ("claro_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "rodape_logotipos" ADD CONSTRAINT "rodape_logotipos_escuro_id_media_id_fk" FOREIGN KEY ("escuro_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "rodape_logotipos" ADD CONSTRAINT "rodape_logotipos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rodape"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rodape" ADD CONSTRAINT "rodape_fundo_fotografia_id_media_id_fk" FOREIGN KEY ("fundo_fotografia_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "rodape_locales" ADD CONSTRAINT "rodape_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rodape"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rodape_v_version_logotipos" ADD CONSTRAINT "_rodape_v_version_logotipos_claro_id_media_id_fk" FOREIGN KEY ("claro_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_rodape_v_version_logotipos" ADD CONSTRAINT "_rodape_v_version_logotipos_escuro_id_media_id_fk" FOREIGN KEY ("escuro_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_rodape_v_version_logotipos" ADD CONSTRAINT "_rodape_v_version_logotipos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rodape_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rodape_v" ADD CONSTRAINT "_rodape_v_version_fundo_fotografia_id_media_id_fk" FOREIGN KEY ("version_fundo_fotografia_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_rodape_v_locales" ADD CONSTRAINT "_rodape_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rodape_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "textos_site_locales" ADD CONSTRAINT "textos_site_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."textos_site"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_textos_site_v_locales" ADD CONSTRAINT "_textos_site_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_textos_site_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "links_locais_order_idx" ON "links_locais" USING btree ("order");
  CREATE INDEX "links_locais_parent_idx" ON "links_locais" USING btree ("parent_id");
  CREATE INDEX "links_visivel_idx" ON "links" USING btree ("visivel");
  CREATE INDEX "links_updated_at_idx" ON "links" USING btree ("updated_at");
  CREATE INDEX "links_created_at_idx" ON "links" USING btree ("created_at");
  CREATE UNIQUE INDEX "links_locales_locale_parent_id_unique" ON "links_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_links_v_version_locais_order_idx" ON "_links_v_version_locais" USING btree ("order");
  CREATE INDEX "_links_v_version_locais_parent_idx" ON "_links_v_version_locais" USING btree ("parent_id");
  CREATE INDEX "_links_v_parent_idx" ON "_links_v" USING btree ("parent_id");
  CREATE INDEX "_links_v_version_version_visivel_idx" ON "_links_v" USING btree ("version_visivel");
  CREATE INDEX "_links_v_version_version_updated_at_idx" ON "_links_v" USING btree ("version_updated_at");
  CREATE INDEX "_links_v_version_version_created_at_idx" ON "_links_v" USING btree ("version_created_at");
  CREATE INDEX "_links_v_created_at_idx" ON "_links_v" USING btree ("created_at");
  CREATE INDEX "_links_v_updated_at_idx" ON "_links_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_links_v_locales_locale_parent_id_unique" ON "_links_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "paginas_traducoes_revistas_order_idx" ON "paginas_traducoes_revistas" USING btree ("order");
  CREATE INDEX "paginas_traducoes_revistas_parent_idx" ON "paginas_traducoes_revistas" USING btree ("parent_id");
  CREATE INDEX "paginas_blocks_texto_order_idx" ON "paginas_blocks_texto" USING btree ("_order");
  CREATE INDEX "paginas_blocks_texto_parent_id_idx" ON "paginas_blocks_texto" USING btree ("_parent_id");
  CREATE INDEX "paginas_blocks_texto_path_idx" ON "paginas_blocks_texto" USING btree ("_path");
  CREATE INDEX "paginas_blocks_texto_locale_idx" ON "paginas_blocks_texto" USING btree ("_locale");
  CREATE INDEX "paginas_blocks_imagem_order_idx" ON "paginas_blocks_imagem" USING btree ("_order");
  CREATE INDEX "paginas_blocks_imagem_parent_id_idx" ON "paginas_blocks_imagem" USING btree ("_parent_id");
  CREATE INDEX "paginas_blocks_imagem_path_idx" ON "paginas_blocks_imagem" USING btree ("_path");
  CREATE INDEX "paginas_blocks_imagem_locale_idx" ON "paginas_blocks_imagem" USING btree ("_locale");
  CREATE INDEX "paginas_blocks_imagem_imagem_idx" ON "paginas_blocks_imagem" USING btree ("imagem_id");
  CREATE INDEX "paginas_blocks_chamada_order_idx" ON "paginas_blocks_chamada" USING btree ("_order");
  CREATE INDEX "paginas_blocks_chamada_parent_id_idx" ON "paginas_blocks_chamada" USING btree ("_parent_id");
  CREATE INDEX "paginas_blocks_chamada_path_idx" ON "paginas_blocks_chamada" USING btree ("_path");
  CREATE INDEX "paginas_blocks_chamada_locale_idx" ON "paginas_blocks_chamada" USING btree ("_locale");
  CREATE INDEX "paginas_blocks_faq_itens_order_idx" ON "paginas_blocks_faq_itens" USING btree ("_order");
  CREATE INDEX "paginas_blocks_faq_itens_parent_id_idx" ON "paginas_blocks_faq_itens" USING btree ("_parent_id");
  CREATE INDEX "paginas_blocks_faq_itens_locale_idx" ON "paginas_blocks_faq_itens" USING btree ("_locale");
  CREATE INDEX "paginas_blocks_faq_order_idx" ON "paginas_blocks_faq" USING btree ("_order");
  CREATE INDEX "paginas_blocks_faq_parent_id_idx" ON "paginas_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "paginas_blocks_faq_path_idx" ON "paginas_blocks_faq" USING btree ("_path");
  CREATE INDEX "paginas_blocks_faq_locale_idx" ON "paginas_blocks_faq" USING btree ("_locale");
  CREATE INDEX "paginas_visivel_idx" ON "paginas" USING btree ("visivel");
  CREATE INDEX "paginas_updated_at_idx" ON "paginas" USING btree ("updated_at");
  CREATE INDEX "paginas_created_at_idx" ON "paginas" USING btree ("created_at");
  CREATE INDEX "paginas__status_idx" ON "paginas" USING btree ("_status");
  CREATE UNIQUE INDEX "paginas_slug_idx" ON "paginas_locales" USING btree ("slug","_locale");
  CREATE INDEX "paginas_seo_seo_imagem_idx" ON "paginas_locales" USING btree ("seo_imagem_id","_locale");
  CREATE UNIQUE INDEX "paginas_locales_locale_parent_id_unique" ON "paginas_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_paginas_v_version_traducoes_revistas_order_idx" ON "_paginas_v_version_traducoes_revistas" USING btree ("order");
  CREATE INDEX "_paginas_v_version_traducoes_revistas_parent_idx" ON "_paginas_v_version_traducoes_revistas" USING btree ("parent_id");
  CREATE INDEX "_paginas_v_blocks_texto_order_idx" ON "_paginas_v_blocks_texto" USING btree ("_order");
  CREATE INDEX "_paginas_v_blocks_texto_parent_id_idx" ON "_paginas_v_blocks_texto" USING btree ("_parent_id");
  CREATE INDEX "_paginas_v_blocks_texto_path_idx" ON "_paginas_v_blocks_texto" USING btree ("_path");
  CREATE INDEX "_paginas_v_blocks_texto_locale_idx" ON "_paginas_v_blocks_texto" USING btree ("_locale");
  CREATE INDEX "_paginas_v_blocks_imagem_order_idx" ON "_paginas_v_blocks_imagem" USING btree ("_order");
  CREATE INDEX "_paginas_v_blocks_imagem_parent_id_idx" ON "_paginas_v_blocks_imagem" USING btree ("_parent_id");
  CREATE INDEX "_paginas_v_blocks_imagem_path_idx" ON "_paginas_v_blocks_imagem" USING btree ("_path");
  CREATE INDEX "_paginas_v_blocks_imagem_locale_idx" ON "_paginas_v_blocks_imagem" USING btree ("_locale");
  CREATE INDEX "_paginas_v_blocks_imagem_imagem_idx" ON "_paginas_v_blocks_imagem" USING btree ("imagem_id");
  CREATE INDEX "_paginas_v_blocks_chamada_order_idx" ON "_paginas_v_blocks_chamada" USING btree ("_order");
  CREATE INDEX "_paginas_v_blocks_chamada_parent_id_idx" ON "_paginas_v_blocks_chamada" USING btree ("_parent_id");
  CREATE INDEX "_paginas_v_blocks_chamada_path_idx" ON "_paginas_v_blocks_chamada" USING btree ("_path");
  CREATE INDEX "_paginas_v_blocks_chamada_locale_idx" ON "_paginas_v_blocks_chamada" USING btree ("_locale");
  CREATE INDEX "_paginas_v_blocks_faq_itens_order_idx" ON "_paginas_v_blocks_faq_itens" USING btree ("_order");
  CREATE INDEX "_paginas_v_blocks_faq_itens_parent_id_idx" ON "_paginas_v_blocks_faq_itens" USING btree ("_parent_id");
  CREATE INDEX "_paginas_v_blocks_faq_itens_locale_idx" ON "_paginas_v_blocks_faq_itens" USING btree ("_locale");
  CREATE INDEX "_paginas_v_blocks_faq_order_idx" ON "_paginas_v_blocks_faq" USING btree ("_order");
  CREATE INDEX "_paginas_v_blocks_faq_parent_id_idx" ON "_paginas_v_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "_paginas_v_blocks_faq_path_idx" ON "_paginas_v_blocks_faq" USING btree ("_path");
  CREATE INDEX "_paginas_v_blocks_faq_locale_idx" ON "_paginas_v_blocks_faq" USING btree ("_locale");
  CREATE INDEX "_paginas_v_parent_idx" ON "_paginas_v" USING btree ("parent_id");
  CREATE INDEX "_paginas_v_version_version_visivel_idx" ON "_paginas_v" USING btree ("version_visivel");
  CREATE INDEX "_paginas_v_version_version_updated_at_idx" ON "_paginas_v" USING btree ("version_updated_at");
  CREATE INDEX "_paginas_v_version_version_created_at_idx" ON "_paginas_v" USING btree ("version_created_at");
  CREATE INDEX "_paginas_v_version_version__status_idx" ON "_paginas_v" USING btree ("version__status");
  CREATE INDEX "_paginas_v_created_at_idx" ON "_paginas_v" USING btree ("created_at");
  CREATE INDEX "_paginas_v_updated_at_idx" ON "_paginas_v" USING btree ("updated_at");
  CREATE INDEX "_paginas_v_snapshot_idx" ON "_paginas_v" USING btree ("snapshot");
  CREATE INDEX "_paginas_v_published_locale_idx" ON "_paginas_v" USING btree ("published_locale");
  CREATE INDEX "_paginas_v_latest_idx" ON "_paginas_v" USING btree ("latest");
  CREATE INDEX "_paginas_v_version_version_slug_idx" ON "_paginas_v_locales" USING btree ("version_slug","_locale");
  CREATE INDEX "_paginas_v_version_seo_version_seo_imagem_idx" ON "_paginas_v_locales" USING btree ("version_seo_imagem_id","_locale");
  CREATE UNIQUE INDEX "_paginas_v_locales_locale_parent_id_unique" ON "_paginas_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "areas_subareas_order_idx" ON "areas_subareas" USING btree ("_order");
  CREATE INDEX "areas_subareas_parent_id_idx" ON "areas_subareas" USING btree ("_parent_id");
  CREATE INDEX "areas_subareas_locale_idx" ON "areas_subareas" USING btree ("_locale");
  CREATE INDEX "areas_faq_order_idx" ON "areas_faq" USING btree ("_order");
  CREATE INDEX "areas_faq_parent_id_idx" ON "areas_faq" USING btree ("_parent_id");
  CREATE INDEX "areas_faq_locale_idx" ON "areas_faq" USING btree ("_locale");
  CREATE INDEX "areas_visivel_idx" ON "areas" USING btree ("visivel");
  CREATE INDEX "areas_updated_at_idx" ON "areas" USING btree ("updated_at");
  CREATE INDEX "areas_created_at_idx" ON "areas" USING btree ("created_at");
  CREATE INDEX "areas__status_idx" ON "areas" USING btree ("_status");
  CREATE UNIQUE INDEX "areas_slug_idx" ON "areas_locales" USING btree ("slug","_locale");
  CREATE INDEX "areas_seo_seo_imagem_idx" ON "areas_locales" USING btree ("seo_imagem_id","_locale");
  CREATE UNIQUE INDEX "areas_locales_locale_parent_id_unique" ON "areas_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "areas_rels_order_idx" ON "areas_rels" USING btree ("order");
  CREATE INDEX "areas_rels_parent_idx" ON "areas_rels" USING btree ("parent_id");
  CREATE INDEX "areas_rels_path_idx" ON "areas_rels" USING btree ("path");
  CREATE INDEX "areas_rels_advogados_id_idx" ON "areas_rels" USING btree ("advogados_id");
  CREATE INDEX "_areas_v_version_subareas_order_idx" ON "_areas_v_version_subareas" USING btree ("_order");
  CREATE INDEX "_areas_v_version_subareas_parent_id_idx" ON "_areas_v_version_subareas" USING btree ("_parent_id");
  CREATE INDEX "_areas_v_version_subareas_locale_idx" ON "_areas_v_version_subareas" USING btree ("_locale");
  CREATE INDEX "_areas_v_version_faq_order_idx" ON "_areas_v_version_faq" USING btree ("_order");
  CREATE INDEX "_areas_v_version_faq_parent_id_idx" ON "_areas_v_version_faq" USING btree ("_parent_id");
  CREATE INDEX "_areas_v_version_faq_locale_idx" ON "_areas_v_version_faq" USING btree ("_locale");
  CREATE INDEX "_areas_v_parent_idx" ON "_areas_v" USING btree ("parent_id");
  CREATE INDEX "_areas_v_version_version_visivel_idx" ON "_areas_v" USING btree ("version_visivel");
  CREATE INDEX "_areas_v_version_version_updated_at_idx" ON "_areas_v" USING btree ("version_updated_at");
  CREATE INDEX "_areas_v_version_version_created_at_idx" ON "_areas_v" USING btree ("version_created_at");
  CREATE INDEX "_areas_v_version_version__status_idx" ON "_areas_v" USING btree ("version__status");
  CREATE INDEX "_areas_v_created_at_idx" ON "_areas_v" USING btree ("created_at");
  CREATE INDEX "_areas_v_updated_at_idx" ON "_areas_v" USING btree ("updated_at");
  CREATE INDEX "_areas_v_snapshot_idx" ON "_areas_v" USING btree ("snapshot");
  CREATE INDEX "_areas_v_published_locale_idx" ON "_areas_v" USING btree ("published_locale");
  CREATE INDEX "_areas_v_latest_idx" ON "_areas_v" USING btree ("latest");
  CREATE INDEX "_areas_v_version_version_slug_idx" ON "_areas_v_locales" USING btree ("version_slug","_locale");
  CREATE INDEX "_areas_v_version_seo_version_seo_imagem_idx" ON "_areas_v_locales" USING btree ("version_seo_imagem_id","_locale");
  CREATE UNIQUE INDEX "_areas_v_locales_locale_parent_id_unique" ON "_areas_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_areas_v_rels_order_idx" ON "_areas_v_rels" USING btree ("order");
  CREATE INDEX "_areas_v_rels_parent_idx" ON "_areas_v_rels" USING btree ("parent_id");
  CREATE INDEX "_areas_v_rels_path_idx" ON "_areas_v_rels" USING btree ("path");
  CREATE INDEX "_areas_v_rels_advogados_id_idx" ON "_areas_v_rels" USING btree ("advogados_id");
  CREATE INDEX "advogados_linguas_order_idx" ON "advogados_linguas" USING btree ("order");
  CREATE INDEX "advogados_linguas_parent_idx" ON "advogados_linguas" USING btree ("parent_id");
  CREATE INDEX "advogados_linguas_locale_idx" ON "advogados_linguas" USING btree ("locale");
  CREATE INDEX "advogados_visivel_idx" ON "advogados" USING btree ("visivel");
  CREATE INDEX "advogados_escritorio_idx" ON "advogados" USING btree ("escritorio_id");
  CREATE INDEX "advogados_updated_at_idx" ON "advogados" USING btree ("updated_at");
  CREATE INDEX "advogados_created_at_idx" ON "advogados" USING btree ("created_at");
  CREATE INDEX "advogados__status_idx" ON "advogados" USING btree ("_status");
  CREATE UNIQUE INDEX "advogados_slug_idx" ON "advogados_locales" USING btree ("slug","_locale");
  CREATE INDEX "advogados_fotografia_idx" ON "advogados_locales" USING btree ("fotografia_id","_locale");
  CREATE INDEX "advogados_seo_seo_imagem_idx" ON "advogados_locales" USING btree ("seo_imagem_id","_locale");
  CREATE UNIQUE INDEX "advogados_locales_locale_parent_id_unique" ON "advogados_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "advogados_rels_order_idx" ON "advogados_rels" USING btree ("order");
  CREATE INDEX "advogados_rels_parent_idx" ON "advogados_rels" USING btree ("parent_id");
  CREATE INDEX "advogados_rels_path_idx" ON "advogados_rels" USING btree ("path");
  CREATE INDEX "advogados_rels_escritorios_id_idx" ON "advogados_rels" USING btree ("escritorios_id");
  CREATE INDEX "advogados_rels_areas_id_idx" ON "advogados_rels" USING btree ("areas_id");
  CREATE INDEX "_advogados_v_version_linguas_order_idx" ON "_advogados_v_version_linguas" USING btree ("order");
  CREATE INDEX "_advogados_v_version_linguas_parent_idx" ON "_advogados_v_version_linguas" USING btree ("parent_id");
  CREATE INDEX "_advogados_v_version_linguas_locale_idx" ON "_advogados_v_version_linguas" USING btree ("locale");
  CREATE INDEX "_advogados_v_parent_idx" ON "_advogados_v" USING btree ("parent_id");
  CREATE INDEX "_advogados_v_version_version_visivel_idx" ON "_advogados_v" USING btree ("version_visivel");
  CREATE INDEX "_advogados_v_version_version_escritorio_idx" ON "_advogados_v" USING btree ("version_escritorio_id");
  CREATE INDEX "_advogados_v_version_version_updated_at_idx" ON "_advogados_v" USING btree ("version_updated_at");
  CREATE INDEX "_advogados_v_version_version_created_at_idx" ON "_advogados_v" USING btree ("version_created_at");
  CREATE INDEX "_advogados_v_version_version__status_idx" ON "_advogados_v" USING btree ("version__status");
  CREATE INDEX "_advogados_v_created_at_idx" ON "_advogados_v" USING btree ("created_at");
  CREATE INDEX "_advogados_v_updated_at_idx" ON "_advogados_v" USING btree ("updated_at");
  CREATE INDEX "_advogados_v_snapshot_idx" ON "_advogados_v" USING btree ("snapshot");
  CREATE INDEX "_advogados_v_published_locale_idx" ON "_advogados_v" USING btree ("published_locale");
  CREATE INDEX "_advogados_v_latest_idx" ON "_advogados_v" USING btree ("latest");
  CREATE INDEX "_advogados_v_version_version_slug_idx" ON "_advogados_v_locales" USING btree ("version_slug","_locale");
  CREATE INDEX "_advogados_v_version_version_fotografia_idx" ON "_advogados_v_locales" USING btree ("version_fotografia_id","_locale");
  CREATE INDEX "_advogados_v_version_seo_version_seo_imagem_idx" ON "_advogados_v_locales" USING btree ("version_seo_imagem_id","_locale");
  CREATE UNIQUE INDEX "_advogados_v_locales_locale_parent_id_unique" ON "_advogados_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_advogados_v_rels_order_idx" ON "_advogados_v_rels" USING btree ("order");
  CREATE INDEX "_advogados_v_rels_parent_idx" ON "_advogados_v_rels" USING btree ("parent_id");
  CREATE INDEX "_advogados_v_rels_path_idx" ON "_advogados_v_rels" USING btree ("path");
  CREATE INDEX "_advogados_v_rels_escritorios_id_idx" ON "_advogados_v_rels" USING btree ("escritorios_id");
  CREATE INDEX "_advogados_v_rels_areas_id_idx" ON "_advogados_v_rels" USING btree ("areas_id");
  CREATE INDEX "artigos_ligacoes_order_idx" ON "artigos_ligacoes" USING btree ("_order");
  CREATE INDEX "artigos_ligacoes_parent_id_idx" ON "artigos_ligacoes" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "artigos_ligacoes_locales_locale_parent_id_unique" ON "artigos_ligacoes_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "artigos_visivel_idx" ON "artigos" USING btree ("visivel");
  CREATE INDEX "artigos_updated_at_idx" ON "artigos" USING btree ("updated_at");
  CREATE INDEX "artigos_created_at_idx" ON "artigos" USING btree ("created_at");
  CREATE INDEX "artigos__status_idx" ON "artigos" USING btree ("_status");
  CREATE UNIQUE INDEX "artigos_slug_idx" ON "artigos_locales" USING btree ("slug","_locale");
  CREATE INDEX "artigos_autor_idx" ON "artigos_locales" USING btree ("autor_id","_locale");
  CREATE INDEX "artigos_imagem_idx" ON "artigos_locales" USING btree ("imagem_id","_locale");
  CREATE INDEX "artigos_ficheiro_idx" ON "artigos_locales" USING btree ("ficheiro_id","_locale");
  CREATE INDEX "artigos_seo_seo_imagem_idx" ON "artigos_locales" USING btree ("seo_imagem_id","_locale");
  CREATE UNIQUE INDEX "artigos_locales_locale_parent_id_unique" ON "artigos_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "artigos_rels_order_idx" ON "artigos_rels" USING btree ("order");
  CREATE INDEX "artigos_rels_parent_idx" ON "artigos_rels" USING btree ("parent_id");
  CREATE INDEX "artigos_rels_path_idx" ON "artigos_rels" USING btree ("path");
  CREATE INDEX "artigos_rels_areas_id_idx" ON "artigos_rels" USING btree ("areas_id");
  CREATE INDEX "_artigos_v_version_ligacoes_order_idx" ON "_artigos_v_version_ligacoes" USING btree ("_order");
  CREATE INDEX "_artigos_v_version_ligacoes_parent_id_idx" ON "_artigos_v_version_ligacoes" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_artigos_v_version_ligacoes_locales_locale_parent_id_unique" ON "_artigos_v_version_ligacoes_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_artigos_v_parent_idx" ON "_artigos_v" USING btree ("parent_id");
  CREATE INDEX "_artigos_v_version_version_visivel_idx" ON "_artigos_v" USING btree ("version_visivel");
  CREATE INDEX "_artigos_v_version_version_updated_at_idx" ON "_artigos_v" USING btree ("version_updated_at");
  CREATE INDEX "_artigos_v_version_version_created_at_idx" ON "_artigos_v" USING btree ("version_created_at");
  CREATE INDEX "_artigos_v_version_version__status_idx" ON "_artigos_v" USING btree ("version__status");
  CREATE INDEX "_artigos_v_created_at_idx" ON "_artigos_v" USING btree ("created_at");
  CREATE INDEX "_artigos_v_updated_at_idx" ON "_artigos_v" USING btree ("updated_at");
  CREATE INDEX "_artigos_v_snapshot_idx" ON "_artigos_v" USING btree ("snapshot");
  CREATE INDEX "_artigos_v_published_locale_idx" ON "_artigos_v" USING btree ("published_locale");
  CREATE INDEX "_artigos_v_latest_idx" ON "_artigos_v" USING btree ("latest");
  CREATE INDEX "_artigos_v_version_version_slug_idx" ON "_artigos_v_locales" USING btree ("version_slug","_locale");
  CREATE INDEX "_artigos_v_version_version_autor_idx" ON "_artigos_v_locales" USING btree ("version_autor_id","_locale");
  CREATE INDEX "_artigos_v_version_version_imagem_idx" ON "_artigos_v_locales" USING btree ("version_imagem_id","_locale");
  CREATE INDEX "_artigos_v_version_version_ficheiro_idx" ON "_artigos_v_locales" USING btree ("version_ficheiro_id","_locale");
  CREATE INDEX "_artigos_v_version_seo_version_seo_imagem_idx" ON "_artigos_v_locales" USING btree ("version_seo_imagem_id","_locale");
  CREATE UNIQUE INDEX "_artigos_v_locales_locale_parent_id_unique" ON "_artigos_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_artigos_v_rels_order_idx" ON "_artigos_v_rels" USING btree ("order");
  CREATE INDEX "_artigos_v_rels_parent_idx" ON "_artigos_v_rels" USING btree ("parent_id");
  CREATE INDEX "_artigos_v_rels_path_idx" ON "_artigos_v_rels" USING btree ("path");
  CREATE INDEX "_artigos_v_rels_areas_id_idx" ON "_artigos_v_rels" USING btree ("areas_id");
  CREATE INDEX "agendamentos_inicio_idx" ON "agendamentos" USING btree ("inicio");
  CREATE INDEX "agendamentos_estado_idx" ON "agendamentos" USING btree ("estado");
  CREATE INDEX "agendamentos_area_idx" ON "agendamentos" USING btree ("area_id");
  CREATE INDEX "agendamentos_escritorio_idx" ON "agendamentos" USING btree ("escritorio_id");
  CREATE INDEX "agendamentos_advogado_idx" ON "agendamentos" USING btree ("advogado_id");
  CREATE INDEX "agendamentos_responsavel_idx" ON "agendamentos" USING btree ("responsavel_id");
  CREATE INDEX "agendamentos_updated_at_idx" ON "agendamentos" USING btree ("updated_at");
  CREATE INDEX "agendamentos_created_at_idx" ON "agendamentos" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_cartao_sizes_cartao_filename_idx" ON "media" USING btree ("sizes_cartao_filename");
  CREATE INDEX "media_sizes_largo_sizes_largo_filename_idx" ON "media" USING btree ("sizes_largo_filename");
  CREATE UNIQUE INDEX "media_locales_locale_parent_id_unique" ON "media_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "escritorios_visivel_idx" ON "escritorios" USING btree ("visivel");
  CREATE INDEX "escritorios_updated_at_idx" ON "escritorios" USING btree ("updated_at");
  CREATE INDEX "escritorios_created_at_idx" ON "escritorios" USING btree ("created_at");
  CREATE UNIQUE INDEX "escritorios_slug_idx" ON "escritorios_locales" USING btree ("slug","_locale");
  CREATE INDEX "escritorios_fotografia_idx" ON "escritorios_locales" USING btree ("fotografia_id","_locale");
  CREATE UNIQUE INDEX "escritorios_locales_locale_parent_id_unique" ON "escritorios_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_escritorios_v_parent_idx" ON "_escritorios_v" USING btree ("parent_id");
  CREATE INDEX "_escritorios_v_version_version_visivel_idx" ON "_escritorios_v" USING btree ("version_visivel");
  CREATE INDEX "_escritorios_v_version_version_updated_at_idx" ON "_escritorios_v" USING btree ("version_updated_at");
  CREATE INDEX "_escritorios_v_version_version_created_at_idx" ON "_escritorios_v" USING btree ("version_created_at");
  CREATE INDEX "_escritorios_v_created_at_idx" ON "_escritorios_v" USING btree ("created_at");
  CREATE INDEX "_escritorios_v_updated_at_idx" ON "_escritorios_v" USING btree ("updated_at");
  CREATE INDEX "_escritorios_v_version_version_slug_idx" ON "_escritorios_v_locales" USING btree ("version_slug","_locale");
  CREATE INDEX "_escritorios_v_version_version_fotografia_idx" ON "_escritorios_v_locales" USING btree ("version_fotografia_id","_locale");
  CREATE UNIQUE INDEX "_escritorios_v_locales_locale_parent_id_unique" ON "_escritorios_v_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "redirecionamentos_de_idx" ON "redirecionamentos" USING btree ("de");
  CREATE INDEX "redirecionamentos_updated_at_idx" ON "redirecionamentos" USING btree ("updated_at");
  CREATE INDEX "redirecionamentos_created_at_idx" ON "redirecionamentos" USING btree ("created_at");
  CREATE INDEX "redes_sociais_visivel_idx" ON "redes_sociais" USING btree ("visivel");
  CREATE INDEX "redes_sociais_updated_at_idx" ON "redes_sociais" USING btree ("updated_at");
  CREATE INDEX "redes_sociais_created_at_idx" ON "redes_sociais" USING btree ("created_at");
  CREATE INDEX "redes_sociais_icone_idx" ON "redes_sociais_locales" USING btree ("icone_id","_locale");
  CREATE UNIQUE INDEX "redes_sociais_locales_locale_parent_id_unique" ON "redes_sociais_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_redes_sociais_v_parent_idx" ON "_redes_sociais_v" USING btree ("parent_id");
  CREATE INDEX "_redes_sociais_v_version_version_visivel_idx" ON "_redes_sociais_v" USING btree ("version_visivel");
  CREATE INDEX "_redes_sociais_v_version_version_updated_at_idx" ON "_redes_sociais_v" USING btree ("version_updated_at");
  CREATE INDEX "_redes_sociais_v_version_version_created_at_idx" ON "_redes_sociais_v" USING btree ("version_created_at");
  CREATE INDEX "_redes_sociais_v_created_at_idx" ON "_redes_sociais_v" USING btree ("created_at");
  CREATE INDEX "_redes_sociais_v_updated_at_idx" ON "_redes_sociais_v" USING btree ("updated_at");
  CREATE INDEX "_redes_sociais_v_version_version_icone_idx" ON "_redes_sociais_v_locales" USING btree ("version_icone_id","_locale");
  CREATE UNIQUE INDEX "_redes_sociais_v_locales_locale_parent_id_unique" ON "_redes_sociais_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "documentos_proprietario_idx" ON "documentos" USING btree ("proprietario_id");
  CREATE INDEX "documentos_updated_at_idx" ON "documentos" USING btree ("updated_at");
  CREATE INDEX "documentos_created_at_idx" ON "documentos" USING btree ("created_at");
  CREATE UNIQUE INDEX "documentos_filename_idx" ON "documentos" USING btree ("filename");
  CREATE INDEX "documentos_rels_order_idx" ON "documentos_rels" USING btree ("order");
  CREATE INDEX "documentos_rels_parent_idx" ON "documentos_rels" USING btree ("parent_id");
  CREATE INDEX "documentos_rels_path_idx" ON "documentos_rels" USING btree ("path");
  CREATE INDEX "documentos_rels_users_id_idx" ON "documentos_rels" USING btree ("users_id");
  CREATE INDEX "users_modulos_order_idx" ON "users_modulos" USING btree ("order");
  CREATE INDEX "users_modulos_parent_idx" ON "users_modulos" USING btree ("parent_id");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_organizacao_idx" ON "users" USING btree ("organizacao_id");
  CREATE INDEX "users_advogado_idx" ON "users" USING btree ("advogado_id");
  CREATE INDEX "users_google_sub_idx" ON "users" USING btree ("google_sub");
  CREATE INDEX "users_entra_oid_idx" ON "users" USING btree ("entra_oid");
  CREATE UNIQUE INDEX "users_lawflow_sub_idx" ON "users" USING btree ("lawflow_sub");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "organizacoes_dominios_permitidos_order_idx" ON "organizacoes_dominios_permitidos" USING btree ("_order");
  CREATE INDEX "organizacoes_dominios_permitidos_parent_id_idx" ON "organizacoes_dominios_permitidos" USING btree ("_parent_id");
  CREATE INDEX "organizacoes_emails_convidados_order_idx" ON "organizacoes_emails_convidados" USING btree ("_order");
  CREATE INDEX "organizacoes_emails_convidados_parent_id_idx" ON "organizacoes_emails_convidados" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "organizacoes_entra_tenant_id_idx" ON "organizacoes" USING btree ("entra_tenant_id");
  CREATE INDEX "organizacoes_updated_at_idx" ON "organizacoes" USING btree ("updated_at");
  CREATE INDEX "organizacoes_created_at_idx" ON "organizacoes" USING btree ("created_at");
  CREATE INDEX "rascunhos_estado_idx" ON "rascunhos" USING btree ("estado");
  CREATE INDEX "rascunhos_documento_idx" ON "rascunhos" USING btree ("documento");
  CREATE INDEX "rascunhos_autor_idx" ON "rascunhos" USING btree ("autor_id");
  CREATE INDEX "rascunhos_decidido_por_idx" ON "rascunhos" USING btree ("decidido_por_id");
  CREATE INDEX "rascunhos_updated_at_idx" ON "rascunhos" USING btree ("updated_at");
  CREATE INDEX "rascunhos_created_at_idx" ON "rascunhos" USING btree ("created_at");
  CREATE INDEX "registos_auditoria_utilizador_idx" ON "registos_auditoria" USING btree ("utilizador_id");
  CREATE INDEX "registos_auditoria_updated_at_idx" ON "registos_auditoria" USING btree ("updated_at");
  CREATE INDEX "registos_auditoria_created_at_idx" ON "registos_auditoria" USING btree ("created_at");
  CREATE INDEX "opcoes_mensais_updated_at_idx" ON "opcoes_mensais" USING btree ("updated_at");
  CREATE INDEX "opcoes_mensais_created_at_idx" ON "opcoes_mensais" USING btree ("created_at");
  CREATE INDEX "cobrancas_linhas_order_idx" ON "cobrancas_linhas" USING btree ("_order");
  CREATE INDEX "cobrancas_linhas_parent_id_idx" ON "cobrancas_linhas" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "cobrancas_periodo_idx" ON "cobrancas" USING btree ("periodo");
  CREATE INDEX "cobrancas_updated_at_idx" ON "cobrancas" USING btree ("updated_at");
  CREATE INDEX "cobrancas_created_at_idx" ON "cobrancas" USING btree ("created_at");
  CREATE INDEX "traducoes_alvo_idx" ON "traducoes" USING btree ("alvo");
  CREATE INDEX "traducoes_traduzido_por_idx" ON "traducoes" USING btree ("traduzido_por_id");
  CREATE INDEX "traducoes_revisto_por_idx" ON "traducoes" USING btree ("revisto_por_id");
  CREATE INDEX "traducoes_aprovado_por_idx" ON "traducoes" USING btree ("aprovado_por_id");
  CREATE INDEX "traducoes_updated_at_idx" ON "traducoes" USING btree ("updated_at");
  CREATE INDEX "traducoes_created_at_idx" ON "traducoes" USING btree ("created_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_links_id_idx" ON "payload_locked_documents_rels" USING btree ("links_id");
  CREATE INDEX "payload_locked_documents_rels_paginas_id_idx" ON "payload_locked_documents_rels" USING btree ("paginas_id");
  CREATE INDEX "payload_locked_documents_rels_areas_id_idx" ON "payload_locked_documents_rels" USING btree ("areas_id");
  CREATE INDEX "payload_locked_documents_rels_advogados_id_idx" ON "payload_locked_documents_rels" USING btree ("advogados_id");
  CREATE INDEX "payload_locked_documents_rels_artigos_id_idx" ON "payload_locked_documents_rels" USING btree ("artigos_id");
  CREATE INDEX "payload_locked_documents_rels_agendamentos_id_idx" ON "payload_locked_documents_rels" USING btree ("agendamentos_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_escritorios_id_idx" ON "payload_locked_documents_rels" USING btree ("escritorios_id");
  CREATE INDEX "payload_locked_documents_rels_redirecionamentos_id_idx" ON "payload_locked_documents_rels" USING btree ("redirecionamentos_id");
  CREATE INDEX "payload_locked_documents_rels_redes_sociais_id_idx" ON "payload_locked_documents_rels" USING btree ("redes_sociais_id");
  CREATE INDEX "payload_locked_documents_rels_documentos_id_idx" ON "payload_locked_documents_rels" USING btree ("documentos_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_organizacoes_id_idx" ON "payload_locked_documents_rels" USING btree ("organizacoes_id");
  CREATE INDEX "payload_locked_documents_rels_rascunhos_id_idx" ON "payload_locked_documents_rels" USING btree ("rascunhos_id");
  CREATE INDEX "payload_locked_documents_rels_registos_auditoria_id_idx" ON "payload_locked_documents_rels" USING btree ("registos_auditoria_id");
  CREATE INDEX "payload_locked_documents_rels_opcoes_mensais_id_idx" ON "payload_locked_documents_rels" USING btree ("opcoes_mensais_id");
  CREATE INDEX "payload_locked_documents_rels_cobrancas_id_idx" ON "payload_locked_documents_rels" USING btree ("cobrancas_id");
  CREATE INDEX "payload_locked_documents_rels_traducoes_id_idx" ON "payload_locked_documents_rels" USING btree ("traducoes_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "inicio_carrossel_imagens_order_idx" ON "inicio_carrossel_imagens" USING btree ("_order");
  CREATE INDEX "inicio_carrossel_imagens_parent_id_idx" ON "inicio_carrossel_imagens" USING btree ("_parent_id");
  CREATE INDEX "inicio_carrossel_imagens_locale_idx" ON "inicio_carrossel_imagens" USING btree ("_locale");
  CREATE INDEX "inicio_carrossel_imagens_imagem_idx" ON "inicio_carrossel_imagens" USING btree ("imagem_id");
  CREATE INDEX "inicio_noticias_order_idx" ON "inicio_noticias" USING btree ("_order");
  CREATE INDEX "inicio_noticias_parent_id_idx" ON "inicio_noticias" USING btree ("_parent_id");
  CREATE INDEX "inicio_noticias_locale_idx" ON "inicio_noticias" USING btree ("_locale");
  CREATE INDEX "inicio_confianca_order_idx" ON "inicio_confianca" USING btree ("_order");
  CREATE INDEX "inicio_confianca_parent_id_idx" ON "inicio_confianca" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "inicio_confianca_locales_locale_parent_id_unique" ON "inicio_confianca_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "inicio_logotipo_animado_claro_idx" ON "inicio" USING btree ("logotipo_animado_claro_id");
  CREATE INDEX "inicio_logotipo_animado_idx" ON "inicio" USING btree ("logotipo_animado_id");
  CREATE INDEX "inicio_segundo_logotipo_claro_idx" ON "inicio" USING btree ("segundo_logotipo_claro_id");
  CREATE INDEX "inicio_segundo_logotipo_escuro_idx" ON "inicio" USING btree ("segundo_logotipo_escuro_id");
  CREATE INDEX "inicio_video_idx" ON "inicio_locales" USING btree ("video_id","_locale");
  CREATE INDEX "inicio_imagem_idx" ON "inicio_locales" USING btree ("imagem_id","_locale");
  CREATE UNIQUE INDEX "inicio_locales_locale_parent_id_unique" ON "inicio_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_inicio_v_version_carrossel_imagens_order_idx" ON "_inicio_v_version_carrossel_imagens" USING btree ("_order");
  CREATE INDEX "_inicio_v_version_carrossel_imagens_parent_id_idx" ON "_inicio_v_version_carrossel_imagens" USING btree ("_parent_id");
  CREATE INDEX "_inicio_v_version_carrossel_imagens_locale_idx" ON "_inicio_v_version_carrossel_imagens" USING btree ("_locale");
  CREATE INDEX "_inicio_v_version_carrossel_imagens_imagem_idx" ON "_inicio_v_version_carrossel_imagens" USING btree ("imagem_id");
  CREATE INDEX "_inicio_v_version_noticias_order_idx" ON "_inicio_v_version_noticias" USING btree ("_order");
  CREATE INDEX "_inicio_v_version_noticias_parent_id_idx" ON "_inicio_v_version_noticias" USING btree ("_parent_id");
  CREATE INDEX "_inicio_v_version_noticias_locale_idx" ON "_inicio_v_version_noticias" USING btree ("_locale");
  CREATE INDEX "_inicio_v_version_confianca_order_idx" ON "_inicio_v_version_confianca" USING btree ("_order");
  CREATE INDEX "_inicio_v_version_confianca_parent_id_idx" ON "_inicio_v_version_confianca" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_inicio_v_version_confianca_locales_locale_parent_id_unique" ON "_inicio_v_version_confianca_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_inicio_v_version_version_logotipo_animado_claro_idx" ON "_inicio_v" USING btree ("version_logotipo_animado_claro_id");
  CREATE INDEX "_inicio_v_version_version_logotipo_animado_idx" ON "_inicio_v" USING btree ("version_logotipo_animado_id");
  CREATE INDEX "_inicio_v_version_version_segundo_logotipo_claro_idx" ON "_inicio_v" USING btree ("version_segundo_logotipo_claro_id");
  CREATE INDEX "_inicio_v_version_version_segundo_logotipo_escuro_idx" ON "_inicio_v" USING btree ("version_segundo_logotipo_escuro_id");
  CREATE INDEX "_inicio_v_created_at_idx" ON "_inicio_v" USING btree ("created_at");
  CREATE INDEX "_inicio_v_updated_at_idx" ON "_inicio_v" USING btree ("updated_at");
  CREATE INDEX "_inicio_v_version_version_video_idx" ON "_inicio_v_locales" USING btree ("version_video_id","_locale");
  CREATE INDEX "_inicio_v_version_version_imagem_idx" ON "_inicio_v_locales" USING btree ("version_imagem_id","_locale");
  CREATE UNIQUE INDEX "_inicio_v_locales_locale_parent_id_unique" ON "_inicio_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "contactos_campos_extra_order_idx" ON "contactos_campos_extra" USING btree ("_order");
  CREATE INDEX "contactos_campos_extra_parent_id_idx" ON "contactos_campos_extra" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pagina_contactos_locales_locale_parent_id_unique" ON "pagina_contactos_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_contactos_campos_extra_v_order_idx" ON "_contactos_campos_extra_v" USING btree ("_order");
  CREATE INDEX "_contactos_campos_extra_v_parent_id_idx" ON "_contactos_campos_extra_v" USING btree ("_parent_id");
  CREATE INDEX "_pagina_contactos_v_created_at_idx" ON "_pagina_contactos_v" USING btree ("created_at");
  CREATE INDEX "_pagina_contactos_v_updated_at_idx" ON "_pagina_contactos_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_pagina_contactos_v_locales_locale_parent_id_unique" ON "_pagina_contactos_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "emails_cc_order_idx" ON "emails_cc" USING btree ("_order");
  CREATE INDEX "emails_cc_parent_id_idx" ON "emails_cc" USING btree ("_parent_id");
  CREATE INDEX "emails_bcc_order_idx" ON "emails_bcc" USING btree ("_order");
  CREATE INDEX "emails_bcc_parent_id_idx" ON "emails_bcc" USING btree ("_parent_id");
  CREATE INDEX "_emails_v_version_cc_order_idx" ON "_emails_v_version_cc" USING btree ("_order");
  CREATE INDEX "_emails_v_version_cc_parent_id_idx" ON "_emails_v_version_cc" USING btree ("_parent_id");
  CREATE INDEX "_emails_v_version_bcc_order_idx" ON "_emails_v_version_bcc" USING btree ("_order");
  CREATE INDEX "_emails_v_version_bcc_parent_id_idx" ON "_emails_v_version_bcc" USING btree ("_parent_id");
  CREATE INDEX "_emails_v_created_at_idx" ON "_emails_v" USING btree ("created_at");
  CREATE INDEX "_emails_v_updated_at_idx" ON "_emails_v" USING btree ("updated_at");
  CREATE INDEX "_cabecalho_v_created_at_idx" ON "_cabecalho_v" USING btree ("created_at");
  CREATE INDEX "_cabecalho_v_updated_at_idx" ON "_cabecalho_v" USING btree ("updated_at");
  CREATE INDEX "marca_logotipo_idx" ON "marca" USING btree ("logotipo_id");
  CREATE INDEX "marca_logotipo_escuro_idx" ON "marca" USING btree ("logotipo_escuro_id");
  CREATE INDEX "marca_favicon_idx" ON "marca_locales" USING btree ("favicon_id","_locale");
  CREATE INDEX "marca_imagem_partilha_idx" ON "marca_locales" USING btree ("imagem_partilha_id","_locale");
  CREATE UNIQUE INDEX "marca_locales_locale_parent_id_unique" ON "marca_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_marca_v_version_version_logotipo_idx" ON "_marca_v" USING btree ("version_logotipo_id");
  CREATE INDEX "_marca_v_version_version_logotipo_escuro_idx" ON "_marca_v" USING btree ("version_logotipo_escuro_id");
  CREATE INDEX "_marca_v_created_at_idx" ON "_marca_v" USING btree ("created_at");
  CREATE INDEX "_marca_v_updated_at_idx" ON "_marca_v" USING btree ("updated_at");
  CREATE INDEX "_marca_v_version_version_favicon_idx" ON "_marca_v_locales" USING btree ("version_favicon_id","_locale");
  CREATE INDEX "_marca_v_version_version_imagem_partilha_idx" ON "_marca_v_locales" USING btree ("version_imagem_partilha_id","_locale");
  CREATE UNIQUE INDEX "_marca_v_locales_locale_parent_id_unique" ON "_marca_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_tema_v_created_at_idx" ON "_tema_v" USING btree ("created_at");
  CREATE INDEX "_tema_v_updated_at_idx" ON "_tema_v" USING btree ("updated_at");
  CREATE INDEX "botoes_especificos_order_idx" ON "botoes_especificos" USING btree ("_order");
  CREATE INDEX "botoes_especificos_parent_id_idx" ON "botoes_especificos" USING btree ("_parent_id");
  CREATE INDEX "botoes_personalizados_order_idx" ON "botoes_personalizados" USING btree ("_order");
  CREATE INDEX "botoes_personalizados_parent_id_idx" ON "botoes_personalizados" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "botoes_personalizados_locales_locale_parent_id_unique" ON "botoes_personalizados_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_botoes_v_version_especificos_order_idx" ON "_botoes_v_version_especificos" USING btree ("_order");
  CREATE INDEX "_botoes_v_version_especificos_parent_id_idx" ON "_botoes_v_version_especificos" USING btree ("_parent_id");
  CREATE INDEX "_botoes_v_version_personalizados_order_idx" ON "_botoes_v_version_personalizados" USING btree ("_order");
  CREATE INDEX "_botoes_v_version_personalizados_parent_id_idx" ON "_botoes_v_version_personalizados" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_botoes_v_version_personalizados_locales_locale_parent_id_un" ON "_botoes_v_version_personalizados_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_botoes_v_created_at_idx" ON "_botoes_v" USING btree ("created_at");
  CREATE INDEX "_botoes_v_updated_at_idx" ON "_botoes_v" USING btree ("updated_at");
  CREATE INDEX "fundo_fotografia_idx" ON "fundo_locales" USING btree ("fotografia_id","_locale");
  CREATE INDEX "fundo_video_idx" ON "fundo_locales" USING btree ("video_id","_locale");
  CREATE INDEX "fundo_capa_video_idx" ON "fundo_locales" USING btree ("capa_video_id","_locale");
  CREATE UNIQUE INDEX "fundo_locales_locale_parent_id_unique" ON "fundo_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_fundo_v_created_at_idx" ON "_fundo_v" USING btree ("created_at");
  CREATE INDEX "_fundo_v_updated_at_idx" ON "_fundo_v" USING btree ("updated_at");
  CREATE INDEX "_fundo_v_version_version_fotografia_idx" ON "_fundo_v_locales" USING btree ("version_fotografia_id","_locale");
  CREATE INDEX "_fundo_v_version_version_video_idx" ON "_fundo_v_locales" USING btree ("version_video_id","_locale");
  CREATE INDEX "_fundo_v_version_version_capa_video_idx" ON "_fundo_v_locales" USING btree ("version_capa_video_id","_locale");
  CREATE UNIQUE INDEX "_fundo_v_locales_locale_parent_id_unique" ON "_fundo_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "rodape_logotipos_order_idx" ON "rodape_logotipos" USING btree ("_order");
  CREATE INDEX "rodape_logotipos_parent_id_idx" ON "rodape_logotipos" USING btree ("_parent_id");
  CREATE INDEX "rodape_logotipos_claro_idx" ON "rodape_logotipos" USING btree ("claro_id");
  CREATE INDEX "rodape_logotipos_escuro_idx" ON "rodape_logotipos" USING btree ("escuro_id");
  CREATE INDEX "rodape_fundo_fotografia_idx" ON "rodape" USING btree ("fundo_fotografia_id");
  CREATE UNIQUE INDEX "rodape_locales_locale_parent_id_unique" ON "rodape_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_rodape_v_version_logotipos_order_idx" ON "_rodape_v_version_logotipos" USING btree ("_order");
  CREATE INDEX "_rodape_v_version_logotipos_parent_id_idx" ON "_rodape_v_version_logotipos" USING btree ("_parent_id");
  CREATE INDEX "_rodape_v_version_logotipos_claro_idx" ON "_rodape_v_version_logotipos" USING btree ("claro_id");
  CREATE INDEX "_rodape_v_version_logotipos_escuro_idx" ON "_rodape_v_version_logotipos" USING btree ("escuro_id");
  CREATE INDEX "_rodape_v_version_version_fundo_fotografia_idx" ON "_rodape_v" USING btree ("version_fundo_fotografia_id");
  CREATE INDEX "_rodape_v_created_at_idx" ON "_rodape_v" USING btree ("created_at");
  CREATE INDEX "_rodape_v_updated_at_idx" ON "_rodape_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_rodape_v_locales_locale_parent_id_unique" ON "_rodape_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_idiomas_v_created_at_idx" ON "_idiomas_v" USING btree ("created_at");
  CREATE INDEX "_idiomas_v_updated_at_idx" ON "_idiomas_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "textos_site_locales_locale_parent_id_unique" ON "textos_site_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_textos_site_v_created_at_idx" ON "_textos_site_v" USING btree ("created_at");
  CREATE INDEX "_textos_site_v_updated_at_idx" ON "_textos_site_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_textos_site_v_locales_locale_parent_id_unique" ON "_textos_site_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_plataforma_v_created_at_idx" ON "_plataforma_v" USING btree ("created_at");
  CREATE INDEX "_plataforma_v_updated_at_idx" ON "_plataforma_v" USING btree ("updated_at");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "links_locais" CASCADE;
  DROP TABLE "links" CASCADE;
  DROP TABLE "links_locales" CASCADE;
  DROP TABLE "_links_v_version_locais" CASCADE;
  DROP TABLE "_links_v" CASCADE;
  DROP TABLE "_links_v_locales" CASCADE;
  DROP TABLE "paginas_traducoes_revistas" CASCADE;
  DROP TABLE "paginas_blocks_texto" CASCADE;
  DROP TABLE "paginas_blocks_imagem" CASCADE;
  DROP TABLE "paginas_blocks_chamada" CASCADE;
  DROP TABLE "paginas_blocks_faq_itens" CASCADE;
  DROP TABLE "paginas_blocks_faq" CASCADE;
  DROP TABLE "paginas" CASCADE;
  DROP TABLE "paginas_locales" CASCADE;
  DROP TABLE "_paginas_v_version_traducoes_revistas" CASCADE;
  DROP TABLE "_paginas_v_blocks_texto" CASCADE;
  DROP TABLE "_paginas_v_blocks_imagem" CASCADE;
  DROP TABLE "_paginas_v_blocks_chamada" CASCADE;
  DROP TABLE "_paginas_v_blocks_faq_itens" CASCADE;
  DROP TABLE "_paginas_v_blocks_faq" CASCADE;
  DROP TABLE "_paginas_v" CASCADE;
  DROP TABLE "_paginas_v_locales" CASCADE;
  DROP TABLE "areas_subareas" CASCADE;
  DROP TABLE "areas_faq" CASCADE;
  DROP TABLE "areas" CASCADE;
  DROP TABLE "areas_locales" CASCADE;
  DROP TABLE "areas_rels" CASCADE;
  DROP TABLE "_areas_v_version_subareas" CASCADE;
  DROP TABLE "_areas_v_version_faq" CASCADE;
  DROP TABLE "_areas_v" CASCADE;
  DROP TABLE "_areas_v_locales" CASCADE;
  DROP TABLE "_areas_v_rels" CASCADE;
  DROP TABLE "advogados_linguas" CASCADE;
  DROP TABLE "advogados" CASCADE;
  DROP TABLE "advogados_locales" CASCADE;
  DROP TABLE "advogados_rels" CASCADE;
  DROP TABLE "_advogados_v_version_linguas" CASCADE;
  DROP TABLE "_advogados_v" CASCADE;
  DROP TABLE "_advogados_v_locales" CASCADE;
  DROP TABLE "_advogados_v_rels" CASCADE;
  DROP TABLE "artigos_ligacoes" CASCADE;
  DROP TABLE "artigos_ligacoes_locales" CASCADE;
  DROP TABLE "artigos" CASCADE;
  DROP TABLE "artigos_locales" CASCADE;
  DROP TABLE "artigos_rels" CASCADE;
  DROP TABLE "_artigos_v_version_ligacoes" CASCADE;
  DROP TABLE "_artigos_v_version_ligacoes_locales" CASCADE;
  DROP TABLE "_artigos_v" CASCADE;
  DROP TABLE "_artigos_v_locales" CASCADE;
  DROP TABLE "_artigos_v_rels" CASCADE;
  DROP TABLE "agendamentos" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "media_locales" CASCADE;
  DROP TABLE "escritorios" CASCADE;
  DROP TABLE "escritorios_locales" CASCADE;
  DROP TABLE "_escritorios_v" CASCADE;
  DROP TABLE "_escritorios_v_locales" CASCADE;
  DROP TABLE "redirecionamentos" CASCADE;
  DROP TABLE "redes_sociais" CASCADE;
  DROP TABLE "redes_sociais_locales" CASCADE;
  DROP TABLE "_redes_sociais_v" CASCADE;
  DROP TABLE "_redes_sociais_v_locales" CASCADE;
  DROP TABLE "documentos" CASCADE;
  DROP TABLE "documentos_rels" CASCADE;
  DROP TABLE "users_modulos" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "organizacoes_dominios_permitidos" CASCADE;
  DROP TABLE "organizacoes_emails_convidados" CASCADE;
  DROP TABLE "organizacoes" CASCADE;
  DROP TABLE "rascunhos" CASCADE;
  DROP TABLE "registos_auditoria" CASCADE;
  DROP TABLE "opcoes_mensais" CASCADE;
  DROP TABLE "cobrancas_linhas" CASCADE;
  DROP TABLE "cobrancas" CASCADE;
  DROP TABLE "traducoes" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "inicio_carrossel_imagens" CASCADE;
  DROP TABLE "inicio_noticias" CASCADE;
  DROP TABLE "inicio_confianca" CASCADE;
  DROP TABLE "inicio_confianca_locales" CASCADE;
  DROP TABLE "inicio" CASCADE;
  DROP TABLE "inicio_locales" CASCADE;
  DROP TABLE "_inicio_v_version_carrossel_imagens" CASCADE;
  DROP TABLE "_inicio_v_version_noticias" CASCADE;
  DROP TABLE "_inicio_v_version_confianca" CASCADE;
  DROP TABLE "_inicio_v_version_confianca_locales" CASCADE;
  DROP TABLE "_inicio_v" CASCADE;
  DROP TABLE "_inicio_v_locales" CASCADE;
  DROP TABLE "contactos_campos_extra" CASCADE;
  DROP TABLE "pagina_contactos" CASCADE;
  DROP TABLE "pagina_contactos_locales" CASCADE;
  DROP TABLE "_contactos_campos_extra_v" CASCADE;
  DROP TABLE "_pagina_contactos_v" CASCADE;
  DROP TABLE "_pagina_contactos_v_locales" CASCADE;
  DROP TABLE "emails_cc" CASCADE;
  DROP TABLE "emails_bcc" CASCADE;
  DROP TABLE "emails" CASCADE;
  DROP TABLE "_emails_v_version_cc" CASCADE;
  DROP TABLE "_emails_v_version_bcc" CASCADE;
  DROP TABLE "_emails_v" CASCADE;
  DROP TABLE "cabecalho" CASCADE;
  DROP TABLE "_cabecalho_v" CASCADE;
  DROP TABLE "marca" CASCADE;
  DROP TABLE "marca_locales" CASCADE;
  DROP TABLE "_marca_v" CASCADE;
  DROP TABLE "_marca_v_locales" CASCADE;
  DROP TABLE "tema" CASCADE;
  DROP TABLE "_tema_v" CASCADE;
  DROP TABLE "botoes_especificos" CASCADE;
  DROP TABLE "botoes_personalizados" CASCADE;
  DROP TABLE "botoes_personalizados_locales" CASCADE;
  DROP TABLE "botoes" CASCADE;
  DROP TABLE "_botoes_v_version_especificos" CASCADE;
  DROP TABLE "_botoes_v_version_personalizados" CASCADE;
  DROP TABLE "_botoes_v_version_personalizados_locales" CASCADE;
  DROP TABLE "_botoes_v" CASCADE;
  DROP TABLE "fundo" CASCADE;
  DROP TABLE "fundo_locales" CASCADE;
  DROP TABLE "_fundo_v" CASCADE;
  DROP TABLE "_fundo_v_locales" CASCADE;
  DROP TABLE "rodape_logotipos" CASCADE;
  DROP TABLE "rodape" CASCADE;
  DROP TABLE "rodape_locales" CASCADE;
  DROP TABLE "_rodape_v_version_logotipos" CASCADE;
  DROP TABLE "_rodape_v" CASCADE;
  DROP TABLE "_rodape_v_locales" CASCADE;
  DROP TABLE "idiomas" CASCADE;
  DROP TABLE "_idiomas_v" CASCADE;
  DROP TABLE "textos_site" CASCADE;
  DROP TABLE "textos_site_locales" CASCADE;
  DROP TABLE "_textos_site_v" CASCADE;
  DROP TABLE "_textos_site_v_locales" CASCADE;
  DROP TABLE "plataforma" CASCADE;
  DROP TABLE "_plataforma_v" CASCADE;
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum_links_locais";
  DROP TYPE "public"."enum_links_estilo";
  DROP TYPE "public"."enum__links_v_version_locais";
  DROP TYPE "public"."enum__links_v_version_estilo";
  DROP TYPE "public"."enum_paginas_traducoes_revistas";
  DROP TYPE "public"."enum_paginas_blocks_texto_distancia_seguinte";
  DROP TYPE "public"."enum_paginas_blocks_texto_fonte";
  DROP TYPE "public"."enum_paginas_blocks_texto_tamanho";
  DROP TYPE "public"."enum_paginas_blocks_texto_alinhamento";
  DROP TYPE "public"."enum_paginas_blocks_imagem_distancia_seguinte";
  DROP TYPE "public"."enum_paginas_blocks_chamada_distancia_seguinte";
  DROP TYPE "public"."enum_paginas_blocks_faq_distancia_seguinte";
  DROP TYPE "public"."enum_paginas_distancias_migalhas_para_titulo";
  DROP TYPE "public"."enum_paginas_distancias_titulo_para_introducao";
  DROP TYPE "public"."enum_paginas_distancias_cabecalho_para_conteudo";
  DROP TYPE "public"."enum_paginas_distancias_conteudo_para_rodape";
  DROP TYPE "public"."enum_paginas_largura";
  DROP TYPE "public"."enum_paginas_status";
  DROP TYPE "public"."enum__paginas_v_version_traducoes_revistas";
  DROP TYPE "public"."enum__paginas_v_blocks_texto_distancia_seguinte";
  DROP TYPE "public"."enum__paginas_v_blocks_texto_fonte";
  DROP TYPE "public"."enum__paginas_v_blocks_texto_tamanho";
  DROP TYPE "public"."enum__paginas_v_blocks_texto_alinhamento";
  DROP TYPE "public"."enum__paginas_v_blocks_imagem_distancia_seguinte";
  DROP TYPE "public"."enum__paginas_v_blocks_chamada_distancia_seguinte";
  DROP TYPE "public"."enum__paginas_v_blocks_faq_distancia_seguinte";
  DROP TYPE "public"."enum__paginas_v_version_distancias_migalhas_para_titulo";
  DROP TYPE "public"."enum__paginas_v_version_distancias_titulo_para_introducao";
  DROP TYPE "public"."enum__paginas_v_version_distancias_cabecalho_para_conteudo";
  DROP TYPE "public"."enum__paginas_v_version_distancias_conteudo_para_rodape";
  DROP TYPE "public"."enum__paginas_v_version_largura";
  DROP TYPE "public"."enum__paginas_v_version_status";
  DROP TYPE "public"."enum__paginas_v_published_locale";
  DROP TYPE "public"."enum_areas_tamanhos_nome";
  DROP TYPE "public"."enum_areas_tamanhos_nome_na_lista";
  DROP TYPE "public"."enum_areas_tamanhos_resposta";
  DROP TYPE "public"."enum_areas_tamanhos_titulo_como_ajudar";
  DROP TYPE "public"."enum_areas_tamanhos_descricao";
  DROP TYPE "public"."enum_areas_tamanhos_subareas";
  DROP TYPE "public"."enum_areas_tamanhos_detalhe_subareas";
  DROP TYPE "public"."enum_areas_tamanhos_perguntas";
  DROP TYPE "public"."enum_areas_tamanhos_respostas_faq";
  DROP TYPE "public"."enum_areas_distancias_migalhas_para_nome";
  DROP TYPE "public"."enum_areas_distancias_nome_para_resposta";
  DROP TYPE "public"."enum_areas_distancias_resposta_para_botao";
  DROP TYPE "public"."enum_areas_distancias_cabecalho_para_conteudo";
  DROP TYPE "public"."enum_areas_distancias_titulo_para_descricao";
  DROP TYPE "public"."enum_areas_distancias_descricao_para_faq";
  DROP TYPE "public"."enum_areas_distancias_conteudo_para_responsaveis";
  DROP TYPE "public"."enum_areas_distancias_responsaveis_para_artigos";
  DROP TYPE "public"."enum_areas_distancias_artigos_para_voltar";
  DROP TYPE "public"."enum_areas_distancias_voltar_para_rodape";
  DROP TYPE "public"."enum_areas_status";
  DROP TYPE "public"."enum__areas_v_version_tamanhos_nome";
  DROP TYPE "public"."enum__areas_v_version_tamanhos_nome_na_lista";
  DROP TYPE "public"."enum__areas_v_version_tamanhos_resposta";
  DROP TYPE "public"."enum__areas_v_version_tamanhos_titulo_como_ajudar";
  DROP TYPE "public"."enum__areas_v_version_tamanhos_descricao";
  DROP TYPE "public"."enum__areas_v_version_tamanhos_subareas";
  DROP TYPE "public"."enum__areas_v_version_tamanhos_detalhe_subareas";
  DROP TYPE "public"."enum__areas_v_version_tamanhos_perguntas";
  DROP TYPE "public"."enum__areas_v_version_tamanhos_respostas_faq";
  DROP TYPE "public"."enum__areas_v_version_distancias_migalhas_para_nome";
  DROP TYPE "public"."enum__areas_v_version_distancias_nome_para_resposta";
  DROP TYPE "public"."enum__areas_v_version_distancias_resposta_para_botao";
  DROP TYPE "public"."enum__areas_v_version_distancias_cabecalho_para_conteudo";
  DROP TYPE "public"."enum__areas_v_version_distancias_titulo_para_descricao";
  DROP TYPE "public"."enum__areas_v_version_distancias_descricao_para_faq";
  DROP TYPE "public"."enum__areas_v_version_distancias_conteudo_para_responsaveis";
  DROP TYPE "public"."enum__areas_v_version_distancias_responsaveis_para_artigos";
  DROP TYPE "public"."enum__areas_v_version_distancias_artigos_para_voltar";
  DROP TYPE "public"."enum__areas_v_version_distancias_voltar_para_rodape";
  DROP TYPE "public"."enum__areas_v_version_status";
  DROP TYPE "public"."enum__areas_v_published_locale";
  DROP TYPE "public"."enum_advogados_linguas";
  DROP TYPE "public"."enum_advogados_status";
  DROP TYPE "public"."enum__advogados_v_version_linguas";
  DROP TYPE "public"."enum__advogados_v_version_status";
  DROP TYPE "public"."enum__advogados_v_published_locale";
  DROP TYPE "public"."enum_artigos_status";
  DROP TYPE "public"."enum_artigos_tipo";
  DROP TYPE "public"."enum_artigos_formato";
  DROP TYPE "public"."enum__artigos_v_version_status";
  DROP TYPE "public"."enum__artigos_v_published_locale";
  DROP TYPE "public"."enum__artigos_v_version_tipo";
  DROP TYPE "public"."enum__artigos_v_version_formato";
  DROP TYPE "public"."enum_agendamentos_estado";
  DROP TYPE "public"."enum_agendamentos_em_nome_de";
  DROP TYPE "public"."enum_agendamentos_modalidade";
  DROP TYPE "public"."enum_agendamentos_periodo_preferido";
  DROP TYPE "public"."enum_agendamentos_origem";
  DROP TYPE "public"."enum_redirecionamentos_tipo";
  DROP TYPE "public"."enum_redes_sociais_rede";
  DROP TYPE "public"."enum__redes_sociais_v_version_rede";
  DROP TYPE "public"."enum_users_modulos";
  DROP TYPE "public"."enum_users_perfil";
  DROP TYPE "public"."enum_users_tipo";
  DROP TYPE "public"."enum_organizacoes_tipo";
  DROP TYPE "public"."enum_rascunhos_estado";
  DROP TYPE "public"."enum_rascunhos_colecao";
  DROP TYPE "public"."enum_registos_auditoria_evento";
  DROP TYPE "public"."enum_opcoes_mensais_modulo";
  DROP TYPE "public"."enum_opcoes_mensais_estado";
  DROP TYPE "public"."enum_cobrancas_estado";
  DROP TYPE "public"."enum_traducoes_lingua";
  DROP TYPE "public"."enum_traducoes_estado";
  DROP TYPE "public"."enum_inicio_logotipo_velocidade";
  DROP TYPE "public"."enum_inicio_letra_titulo_tamanho";
  DROP TYPE "public"."enum_inicio_letra_titulo_fonte";
  DROP TYPE "public"."enum_inicio_letra_titulo_espessura";
  DROP TYPE "public"."enum_inicio_letra_subtitulo_tamanho";
  DROP TYPE "public"."enum_inicio_letra_subtitulo_fonte";
  DROP TYPE "public"."enum_inicio_letra_subtitulo_espessura";
  DROP TYPE "public"."enum_inicio_carrossel_ajuste";
  DROP TYPE "public"."enum_inicio_noticias_velocidade";
  DROP TYPE "public"."enum_inicio_distancias_topo_do_destaque";
  DROP TYPE "public"."enum_inicio_distancias_etiqueta_para_titulo";
  DROP TYPE "public"."enum_inicio_distancias_titulo_para_subtitulo";
  DROP TYPE "public"."enum_inicio_distancias_subtitulo_para_botoes";
  DROP TYPE "public"."enum_inicio_distancias_fim_do_destaque";
  DROP TYPE "public"."enum_inicio_distancias_destaque_para_faixa";
  DROP TYPE "public"."enum_inicio_distancias_faixa_para_equipa";
  DROP TYPE "public"."enum_inicio_distancias_equipa_titulo_para_cartoes";
  DROP TYPE "public"."enum_inicio_distancias_equipa_para_rodape";
  DROP TYPE "public"."enum__inicio_v_version_logotipo_velocidade";
  DROP TYPE "public"."enum__inicio_v_version_letra_titulo_tamanho";
  DROP TYPE "public"."enum__inicio_v_version_letra_titulo_fonte";
  DROP TYPE "public"."enum__inicio_v_version_letra_titulo_espessura";
  DROP TYPE "public"."enum__inicio_v_version_letra_subtitulo_tamanho";
  DROP TYPE "public"."enum__inicio_v_version_letra_subtitulo_fonte";
  DROP TYPE "public"."enum__inicio_v_version_letra_subtitulo_espessura";
  DROP TYPE "public"."enum__inicio_v_version_carrossel_ajuste";
  DROP TYPE "public"."enum__inicio_v_version_noticias_velocidade";
  DROP TYPE "public"."enum__inicio_v_version_distancias_topo_do_destaque";
  DROP TYPE "public"."enum__inicio_v_version_distancias_etiqueta_para_titulo";
  DROP TYPE "public"."enum__inicio_v_version_distancias_titulo_para_subtitulo";
  DROP TYPE "public"."enum__inicio_v_version_distancias_subtitulo_para_botoes";
  DROP TYPE "public"."enum__inicio_v_version_distancias_fim_do_destaque";
  DROP TYPE "public"."enum__inicio_v_version_distancias_destaque_para_faixa";
  DROP TYPE "public"."enum__inicio_v_version_distancias_faixa_para_equipa";
  DROP TYPE "public"."enum__inicio_v_version_distancias_equipa_titulo_para_cartoes";
  DROP TYPE "public"."enum__inicio_v_version_distancias_equipa_para_rodape";
  DROP TYPE "public"."enum_contactos_campos_extra_tipo";
  DROP TYPE "public"."enum__contactos_campos_extra_v_tipo";
  DROP TYPE "public"."enum_emails_fornecedor";
  DROP TYPE "public"."enum_emails_smtp_seguranca";
  DROP TYPE "public"."enum__emails_v_version_fornecedor";
  DROP TYPE "public"."enum__emails_v_version_smtp_seguranca";
  DROP TYPE "public"."enum_cabecalho_posicao_menu";
  DROP TYPE "public"."enum_cabecalho_estilo_barra";
  DROP TYPE "public"."enum_cabecalho_modos_cor";
  DROP TYPE "public"."enum__cabecalho_v_version_posicao_menu";
  DROP TYPE "public"."enum__cabecalho_v_version_estilo_barra";
  DROP TYPE "public"."enum__cabecalho_v_version_modos_cor";
  DROP TYPE "public"."enum_tema_fonte_titulos";
  DROP TYPE "public"."enum_tema_fonte_texto";
  DROP TYPE "public"."enum_tema_fonte_menu";
  DROP TYPE "public"."enum__tema_v_version_fonte_titulos";
  DROP TYPE "public"."enum__tema_v_version_fonte_texto";
  DROP TYPE "public"."enum__tema_v_version_fonte_menu";
  DROP TYPE "public"."enum_botoes_especificos_botao";
  DROP TYPE "public"."enum_botoes_especificos_forma";
  DROP TYPE "public"."enum_botoes_especificos_espessura_borda";
  DROP TYPE "public"."enum_botoes_especificos_efeito";
  DROP TYPE "public"."enum_botoes_personalizados_estilo";
  DROP TYPE "public"."enum_botoes_personalizados_forma";
  DROP TYPE "public"."enum_botoes_personalizados_espessura_borda";
  DROP TYPE "public"."enum_botoes_personalizados_efeito";
  DROP TYPE "public"."enum_botoes_todos_forma";
  DROP TYPE "public"."enum_botoes_todos_espessura_borda";
  DROP TYPE "public"."enum_botoes_todos_efeito";
  DROP TYPE "public"."enum__botoes_v_version_especificos_botao";
  DROP TYPE "public"."enum__botoes_v_version_especificos_forma";
  DROP TYPE "public"."enum__botoes_v_version_especificos_espessura_borda";
  DROP TYPE "public"."enum__botoes_v_version_especificos_efeito";
  DROP TYPE "public"."enum__botoes_v_version_personalizados_estilo";
  DROP TYPE "public"."enum__botoes_v_version_personalizados_forma";
  DROP TYPE "public"."enum__botoes_v_version_personalizados_espessura_borda";
  DROP TYPE "public"."enum__botoes_v_version_personalizados_efeito";
  DROP TYPE "public"."enum__botoes_v_version_todos_forma";
  DROP TYPE "public"."enum__botoes_v_version_todos_espessura_borda";
  DROP TYPE "public"."enum__botoes_v_version_todos_efeito";
  DROP TYPE "public"."enum_fundo_tipo";
  DROP TYPE "public"."enum_fundo_ajuste";
  DROP TYPE "public"."enum_fundo_posicao";
  DROP TYPE "public"."enum__fundo_v_version_tipo";
  DROP TYPE "public"."enum__fundo_v_version_ajuste";
  DROP TYPE "public"."enum__fundo_v_version_posicao";
  DROP TYPE "public"."enum_rodape_fundo_tipo";
  DROP TYPE "public"."enum_rodape_fundo_posicao";
  DROP TYPE "public"."enum__rodape_v_version_fundo_tipo";
  DROP TYPE "public"."enum__rodape_v_version_fundo_posicao";
  DROP TYPE "public"."enum_idiomas_variant_chines";
  DROP TYPE "public"."enum__idiomas_v_version_variant_chines";
  DROP TYPE "public"."enum_plataforma_plano";
  DROP TYPE "public"."enum__plataforma_v_version_plano";`)
}
