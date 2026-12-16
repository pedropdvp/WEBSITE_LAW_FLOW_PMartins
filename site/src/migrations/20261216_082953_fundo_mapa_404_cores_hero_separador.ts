import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_textos_site_fundo_mapa_tipo" AS ENUM('tema', 'cor', 'fotografia');
  CREATE TYPE "public"."enum_textos_site_fundo_mapa_posicao" AS ENUM('topo', 'centro', 'baixo');
  CREATE TYPE "public"."enum_textos_site_fundo_erros_tipo" AS ENUM('tema', 'cor', 'fotografia');
  CREATE TYPE "public"."enum_textos_site_fundo_erros_posicao" AS ENUM('topo', 'centro', 'baixo');
  CREATE TYPE "public"."enum__textos_site_v_version_fundo_mapa_tipo" AS ENUM('tema', 'cor', 'fotografia');
  CREATE TYPE "public"."enum__textos_site_v_version_fundo_mapa_posicao" AS ENUM('topo', 'centro', 'baixo');
  CREATE TYPE "public"."enum__textos_site_v_version_fundo_erros_tipo" AS ENUM('tema', 'cor', 'fotografia');
  CREATE TYPE "public"."enum__textos_site_v_version_fundo_erros_posicao" AS ENUM('topo', 'centro', 'baixo');
  ALTER TABLE "inicio" ADD COLUMN "cores_titulo_cor_claro" varchar;
  ALTER TABLE "inicio" ADD COLUMN "cores_titulo_cor_escuro" varchar;
  ALTER TABLE "inicio" ADD COLUMN "cores_subtitulo_cor_claro" varchar;
  ALTER TABLE "inicio" ADD COLUMN "cores_subtitulo_cor_escuro" varchar;
  ALTER TABLE "_inicio_v" ADD COLUMN "version_cores_titulo_cor_claro" varchar;
  ALTER TABLE "_inicio_v" ADD COLUMN "version_cores_titulo_cor_escuro" varchar;
  ALTER TABLE "_inicio_v" ADD COLUMN "version_cores_subtitulo_cor_claro" varchar;
  ALTER TABLE "_inicio_v" ADD COLUMN "version_cores_subtitulo_cor_escuro" varchar;
  ALTER TABLE "marca_locales" ADD COLUMN "titulo_separador" varchar;
  ALTER TABLE "marca_locales" ADD COLUMN "sufixo_separador" varchar;
  ALTER TABLE "_marca_v_locales" ADD COLUMN "version_titulo_separador" varchar;
  ALTER TABLE "_marca_v_locales" ADD COLUMN "version_sufixo_separador" varchar;
  ALTER TABLE "textos_site" ADD COLUMN "fundo_mapa_tipo" "enum_textos_site_fundo_mapa_tipo" DEFAULT 'tema';
  ALTER TABLE "textos_site" ADD COLUMN "fundo_mapa_cor_claro" varchar;
  ALTER TABLE "textos_site" ADD COLUMN "fundo_mapa_cor_escuro" varchar;
  ALTER TABLE "textos_site" ADD COLUMN "fundo_mapa_fotografia_id" integer;
  ALTER TABLE "textos_site" ADD COLUMN "fundo_mapa_posicao" "enum_textos_site_fundo_mapa_posicao" DEFAULT 'centro';
  ALTER TABLE "textos_site" ADD COLUMN "fundo_mapa_veu" numeric DEFAULT 70;
  ALTER TABLE "textos_site" ADD COLUMN "fundo_mapa_transparencia" numeric DEFAULT 0;
  ALTER TABLE "textos_site" ADD COLUMN "fundo_erros_tipo" "enum_textos_site_fundo_erros_tipo" DEFAULT 'tema';
  ALTER TABLE "textos_site" ADD COLUMN "fundo_erros_cor_claro" varchar;
  ALTER TABLE "textos_site" ADD COLUMN "fundo_erros_cor_escuro" varchar;
  ALTER TABLE "textos_site" ADD COLUMN "fundo_erros_fotografia_id" integer;
  ALTER TABLE "textos_site" ADD COLUMN "fundo_erros_posicao" "enum_textos_site_fundo_erros_posicao" DEFAULT 'centro';
  ALTER TABLE "textos_site" ADD COLUMN "fundo_erros_veu" numeric DEFAULT 70;
  ALTER TABLE "textos_site" ADD COLUMN "fundo_erros_transparencia" numeric DEFAULT 0;
  ALTER TABLE "_textos_site_v" ADD COLUMN "version_fundo_mapa_tipo" "enum__textos_site_v_version_fundo_mapa_tipo" DEFAULT 'tema';
  ALTER TABLE "_textos_site_v" ADD COLUMN "version_fundo_mapa_cor_claro" varchar;
  ALTER TABLE "_textos_site_v" ADD COLUMN "version_fundo_mapa_cor_escuro" varchar;
  ALTER TABLE "_textos_site_v" ADD COLUMN "version_fundo_mapa_fotografia_id" integer;
  ALTER TABLE "_textos_site_v" ADD COLUMN "version_fundo_mapa_posicao" "enum__textos_site_v_version_fundo_mapa_posicao" DEFAULT 'centro';
  ALTER TABLE "_textos_site_v" ADD COLUMN "version_fundo_mapa_veu" numeric DEFAULT 70;
  ALTER TABLE "_textos_site_v" ADD COLUMN "version_fundo_mapa_transparencia" numeric DEFAULT 0;
  ALTER TABLE "_textos_site_v" ADD COLUMN "version_fundo_erros_tipo" "enum__textos_site_v_version_fundo_erros_tipo" DEFAULT 'tema';
  ALTER TABLE "_textos_site_v" ADD COLUMN "version_fundo_erros_cor_claro" varchar;
  ALTER TABLE "_textos_site_v" ADD COLUMN "version_fundo_erros_cor_escuro" varchar;
  ALTER TABLE "_textos_site_v" ADD COLUMN "version_fundo_erros_fotografia_id" integer;
  ALTER TABLE "_textos_site_v" ADD COLUMN "version_fundo_erros_posicao" "enum__textos_site_v_version_fundo_erros_posicao" DEFAULT 'centro';
  ALTER TABLE "_textos_site_v" ADD COLUMN "version_fundo_erros_veu" numeric DEFAULT 70;
  ALTER TABLE "_textos_site_v" ADD COLUMN "version_fundo_erros_transparencia" numeric DEFAULT 0;
  ALTER TABLE "textos_site" ADD CONSTRAINT "textos_site_fundo_mapa_fotografia_id_media_id_fk" FOREIGN KEY ("fundo_mapa_fotografia_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "textos_site" ADD CONSTRAINT "textos_site_fundo_erros_fotografia_id_media_id_fk" FOREIGN KEY ("fundo_erros_fotografia_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_textos_site_v" ADD CONSTRAINT "_textos_site_v_version_fundo_mapa_fotografia_id_media_id_fk" FOREIGN KEY ("version_fundo_mapa_fotografia_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_textos_site_v" ADD CONSTRAINT "_textos_site_v_version_fundo_erros_fotografia_id_media_id_fk" FOREIGN KEY ("version_fundo_erros_fotografia_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "textos_site_fundo_mapa_fundo_mapa_fotografia_idx" ON "textos_site" USING btree ("fundo_mapa_fotografia_id");
  CREATE INDEX "textos_site_fundo_erros_fundo_erros_fotografia_idx" ON "textos_site" USING btree ("fundo_erros_fotografia_id");
  CREATE INDEX "_textos_site_v_version_fundo_mapa_version_fundo_mapa_fot_idx" ON "_textos_site_v" USING btree ("version_fundo_mapa_fotografia_id");
  CREATE INDEX "_textos_site_v_version_fundo_erros_version_fundo_erros_f_idx" ON "_textos_site_v" USING btree ("version_fundo_erros_fotografia_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "textos_site" DROP CONSTRAINT "textos_site_fundo_mapa_fotografia_id_media_id_fk";
  
  ALTER TABLE "textos_site" DROP CONSTRAINT "textos_site_fundo_erros_fotografia_id_media_id_fk";
  
  ALTER TABLE "_textos_site_v" DROP CONSTRAINT "_textos_site_v_version_fundo_mapa_fotografia_id_media_id_fk";
  
  ALTER TABLE "_textos_site_v" DROP CONSTRAINT "_textos_site_v_version_fundo_erros_fotografia_id_media_id_fk";
  
  DROP INDEX "textos_site_fundo_mapa_fundo_mapa_fotografia_idx";
  DROP INDEX "textos_site_fundo_erros_fundo_erros_fotografia_idx";
  DROP INDEX "_textos_site_v_version_fundo_mapa_version_fundo_mapa_fot_idx";
  DROP INDEX "_textos_site_v_version_fundo_erros_version_fundo_erros_f_idx";
  ALTER TABLE "inicio" DROP COLUMN "cores_titulo_cor_claro";
  ALTER TABLE "inicio" DROP COLUMN "cores_titulo_cor_escuro";
  ALTER TABLE "inicio" DROP COLUMN "cores_subtitulo_cor_claro";
  ALTER TABLE "inicio" DROP COLUMN "cores_subtitulo_cor_escuro";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_cores_titulo_cor_claro";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_cores_titulo_cor_escuro";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_cores_subtitulo_cor_claro";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_cores_subtitulo_cor_escuro";
  ALTER TABLE "marca_locales" DROP COLUMN "titulo_separador";
  ALTER TABLE "marca_locales" DROP COLUMN "sufixo_separador";
  ALTER TABLE "_marca_v_locales" DROP COLUMN "version_titulo_separador";
  ALTER TABLE "_marca_v_locales" DROP COLUMN "version_sufixo_separador";
  ALTER TABLE "textos_site" DROP COLUMN "fundo_mapa_tipo";
  ALTER TABLE "textos_site" DROP COLUMN "fundo_mapa_cor_claro";
  ALTER TABLE "textos_site" DROP COLUMN "fundo_mapa_cor_escuro";
  ALTER TABLE "textos_site" DROP COLUMN "fundo_mapa_fotografia_id";
  ALTER TABLE "textos_site" DROP COLUMN "fundo_mapa_posicao";
  ALTER TABLE "textos_site" DROP COLUMN "fundo_mapa_veu";
  ALTER TABLE "textos_site" DROP COLUMN "fundo_mapa_transparencia";
  ALTER TABLE "textos_site" DROP COLUMN "fundo_erros_tipo";
  ALTER TABLE "textos_site" DROP COLUMN "fundo_erros_cor_claro";
  ALTER TABLE "textos_site" DROP COLUMN "fundo_erros_cor_escuro";
  ALTER TABLE "textos_site" DROP COLUMN "fundo_erros_fotografia_id";
  ALTER TABLE "textos_site" DROP COLUMN "fundo_erros_posicao";
  ALTER TABLE "textos_site" DROP COLUMN "fundo_erros_veu";
  ALTER TABLE "textos_site" DROP COLUMN "fundo_erros_transparencia";
  ALTER TABLE "_textos_site_v" DROP COLUMN "version_fundo_mapa_tipo";
  ALTER TABLE "_textos_site_v" DROP COLUMN "version_fundo_mapa_cor_claro";
  ALTER TABLE "_textos_site_v" DROP COLUMN "version_fundo_mapa_cor_escuro";
  ALTER TABLE "_textos_site_v" DROP COLUMN "version_fundo_mapa_fotografia_id";
  ALTER TABLE "_textos_site_v" DROP COLUMN "version_fundo_mapa_posicao";
  ALTER TABLE "_textos_site_v" DROP COLUMN "version_fundo_mapa_veu";
  ALTER TABLE "_textos_site_v" DROP COLUMN "version_fundo_mapa_transparencia";
  ALTER TABLE "_textos_site_v" DROP COLUMN "version_fundo_erros_tipo";
  ALTER TABLE "_textos_site_v" DROP COLUMN "version_fundo_erros_cor_claro";
  ALTER TABLE "_textos_site_v" DROP COLUMN "version_fundo_erros_cor_escuro";
  ALTER TABLE "_textos_site_v" DROP COLUMN "version_fundo_erros_fotografia_id";
  ALTER TABLE "_textos_site_v" DROP COLUMN "version_fundo_erros_posicao";
  ALTER TABLE "_textos_site_v" DROP COLUMN "version_fundo_erros_veu";
  ALTER TABLE "_textos_site_v" DROP COLUMN "version_fundo_erros_transparencia";
  DROP TYPE "public"."enum_textos_site_fundo_mapa_tipo";
  DROP TYPE "public"."enum_textos_site_fundo_mapa_posicao";
  DROP TYPE "public"."enum_textos_site_fundo_erros_tipo";
  DROP TYPE "public"."enum_textos_site_fundo_erros_posicao";
  DROP TYPE "public"."enum__textos_site_v_version_fundo_mapa_tipo";
  DROP TYPE "public"."enum__textos_site_v_version_fundo_mapa_posicao";
  DROP TYPE "public"."enum__textos_site_v_version_fundo_erros_tipo";
  DROP TYPE "public"."enum__textos_site_v_version_fundo_erros_posicao";`)
}
