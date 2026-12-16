import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_inicio_barra_fundo_tipo" AS ENUM('tema', 'transparente', 'cor', 'fotografia');
  CREATE TYPE "public"."enum_inicio_barra_fundo_posicao" AS ENUM('topo', 'centro', 'baixo');
  CREATE TYPE "public"."enum_inicio_faixa_fundo_tipo" AS ENUM('tema', 'cor', 'fotografia');
  CREATE TYPE "public"."enum_inicio_faixa_fundo_posicao" AS ENUM('topo', 'centro', 'baixo');
  CREATE TYPE "public"."enum__inicio_v_version_barra_fundo_tipo" AS ENUM('tema', 'transparente', 'cor', 'fotografia');
  CREATE TYPE "public"."enum__inicio_v_version_barra_fundo_posicao" AS ENUM('topo', 'centro', 'baixo');
  CREATE TYPE "public"."enum__inicio_v_version_faixa_fundo_tipo" AS ENUM('tema', 'cor', 'fotografia');
  CREATE TYPE "public"."enum__inicio_v_version_faixa_fundo_posicao" AS ENUM('topo', 'centro', 'baixo');
  ALTER TABLE "inicio" ADD COLUMN "barra_fundo_tipo" "enum_inicio_barra_fundo_tipo" DEFAULT 'tema';
  ALTER TABLE "inicio" ADD COLUMN "barra_fundo_cor_claro" varchar;
  ALTER TABLE "inicio" ADD COLUMN "barra_fundo_cor_escuro" varchar;
  ALTER TABLE "inicio" ADD COLUMN "barra_fundo_fotografia_id" integer;
  ALTER TABLE "inicio" ADD COLUMN "barra_fundo_posicao" "enum_inicio_barra_fundo_posicao" DEFAULT 'centro';
  ALTER TABLE "inicio" ADD COLUMN "barra_fundo_veu" numeric DEFAULT 70;
  ALTER TABLE "inicio" ADD COLUMN "barra_fundo_transparencia" numeric DEFAULT 0;
  ALTER TABLE "inicio" ADD COLUMN "faixa_fundo_tipo" "enum_inicio_faixa_fundo_tipo" DEFAULT 'tema';
  ALTER TABLE "inicio" ADD COLUMN "faixa_fundo_cor_claro" varchar;
  ALTER TABLE "inicio" ADD COLUMN "faixa_fundo_cor_escuro" varchar;
  ALTER TABLE "inicio" ADD COLUMN "faixa_fundo_fotografia_id" integer;
  ALTER TABLE "inicio" ADD COLUMN "faixa_fundo_posicao" "enum_inicio_faixa_fundo_posicao" DEFAULT 'centro';
  ALTER TABLE "inicio" ADD COLUMN "faixa_fundo_veu" numeric DEFAULT 70;
  ALTER TABLE "inicio" ADD COLUMN "faixa_fundo_transparencia" numeric DEFAULT 0;
  ALTER TABLE "_inicio_v" ADD COLUMN "version_barra_fundo_tipo" "enum__inicio_v_version_barra_fundo_tipo" DEFAULT 'tema';
  ALTER TABLE "_inicio_v" ADD COLUMN "version_barra_fundo_cor_claro" varchar;
  ALTER TABLE "_inicio_v" ADD COLUMN "version_barra_fundo_cor_escuro" varchar;
  ALTER TABLE "_inicio_v" ADD COLUMN "version_barra_fundo_fotografia_id" integer;
  ALTER TABLE "_inicio_v" ADD COLUMN "version_barra_fundo_posicao" "enum__inicio_v_version_barra_fundo_posicao" DEFAULT 'centro';
  ALTER TABLE "_inicio_v" ADD COLUMN "version_barra_fundo_veu" numeric DEFAULT 70;
  ALTER TABLE "_inicio_v" ADD COLUMN "version_barra_fundo_transparencia" numeric DEFAULT 0;
  ALTER TABLE "_inicio_v" ADD COLUMN "version_faixa_fundo_tipo" "enum__inicio_v_version_faixa_fundo_tipo" DEFAULT 'tema';
  ALTER TABLE "_inicio_v" ADD COLUMN "version_faixa_fundo_cor_claro" varchar;
  ALTER TABLE "_inicio_v" ADD COLUMN "version_faixa_fundo_cor_escuro" varchar;
  ALTER TABLE "_inicio_v" ADD COLUMN "version_faixa_fundo_fotografia_id" integer;
  ALTER TABLE "_inicio_v" ADD COLUMN "version_faixa_fundo_posicao" "enum__inicio_v_version_faixa_fundo_posicao" DEFAULT 'centro';
  ALTER TABLE "_inicio_v" ADD COLUMN "version_faixa_fundo_veu" numeric DEFAULT 70;
  ALTER TABLE "_inicio_v" ADD COLUMN "version_faixa_fundo_transparencia" numeric DEFAULT 0;
  ALTER TABLE "inicio" ADD CONSTRAINT "inicio_barra_fundo_fotografia_id_media_id_fk" FOREIGN KEY ("barra_fundo_fotografia_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "inicio" ADD CONSTRAINT "inicio_faixa_fundo_fotografia_id_media_id_fk" FOREIGN KEY ("faixa_fundo_fotografia_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_inicio_v" ADD CONSTRAINT "_inicio_v_version_barra_fundo_fotografia_id_media_id_fk" FOREIGN KEY ("version_barra_fundo_fotografia_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_inicio_v" ADD CONSTRAINT "_inicio_v_version_faixa_fundo_fotografia_id_media_id_fk" FOREIGN KEY ("version_faixa_fundo_fotografia_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "inicio_barra_fundo_barra_fundo_fotografia_idx" ON "inicio" USING btree ("barra_fundo_fotografia_id");
  CREATE INDEX "inicio_faixa_fundo_faixa_fundo_fotografia_idx" ON "inicio" USING btree ("faixa_fundo_fotografia_id");
  CREATE INDEX "_inicio_v_version_barra_fundo_version_barra_fundo_fotogr_idx" ON "_inicio_v" USING btree ("version_barra_fundo_fotografia_id");
  CREATE INDEX "_inicio_v_version_faixa_fundo_version_faixa_fundo_fotogr_idx" ON "_inicio_v" USING btree ("version_faixa_fundo_fotografia_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "inicio" DROP CONSTRAINT "inicio_barra_fundo_fotografia_id_media_id_fk";
  
  ALTER TABLE "inicio" DROP CONSTRAINT "inicio_faixa_fundo_fotografia_id_media_id_fk";
  
  ALTER TABLE "_inicio_v" DROP CONSTRAINT "_inicio_v_version_barra_fundo_fotografia_id_media_id_fk";
  
  ALTER TABLE "_inicio_v" DROP CONSTRAINT "_inicio_v_version_faixa_fundo_fotografia_id_media_id_fk";
  
  DROP INDEX "inicio_barra_fundo_barra_fundo_fotografia_idx";
  DROP INDEX "inicio_faixa_fundo_faixa_fundo_fotografia_idx";
  DROP INDEX "_inicio_v_version_barra_fundo_version_barra_fundo_fotogr_idx";
  DROP INDEX "_inicio_v_version_faixa_fundo_version_faixa_fundo_fotogr_idx";
  ALTER TABLE "inicio" DROP COLUMN "barra_fundo_tipo";
  ALTER TABLE "inicio" DROP COLUMN "barra_fundo_cor_claro";
  ALTER TABLE "inicio" DROP COLUMN "barra_fundo_cor_escuro";
  ALTER TABLE "inicio" DROP COLUMN "barra_fundo_fotografia_id";
  ALTER TABLE "inicio" DROP COLUMN "barra_fundo_posicao";
  ALTER TABLE "inicio" DROP COLUMN "barra_fundo_veu";
  ALTER TABLE "inicio" DROP COLUMN "barra_fundo_transparencia";
  ALTER TABLE "inicio" DROP COLUMN "faixa_fundo_tipo";
  ALTER TABLE "inicio" DROP COLUMN "faixa_fundo_cor_claro";
  ALTER TABLE "inicio" DROP COLUMN "faixa_fundo_cor_escuro";
  ALTER TABLE "inicio" DROP COLUMN "faixa_fundo_fotografia_id";
  ALTER TABLE "inicio" DROP COLUMN "faixa_fundo_posicao";
  ALTER TABLE "inicio" DROP COLUMN "faixa_fundo_veu";
  ALTER TABLE "inicio" DROP COLUMN "faixa_fundo_transparencia";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_barra_fundo_tipo";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_barra_fundo_cor_claro";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_barra_fundo_cor_escuro";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_barra_fundo_fotografia_id";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_barra_fundo_posicao";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_barra_fundo_veu";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_barra_fundo_transparencia";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_faixa_fundo_tipo";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_faixa_fundo_cor_claro";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_faixa_fundo_cor_escuro";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_faixa_fundo_fotografia_id";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_faixa_fundo_posicao";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_faixa_fundo_veu";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_faixa_fundo_transparencia";
  DROP TYPE "public"."enum_inicio_barra_fundo_tipo";
  DROP TYPE "public"."enum_inicio_barra_fundo_posicao";
  DROP TYPE "public"."enum_inicio_faixa_fundo_tipo";
  DROP TYPE "public"."enum_inicio_faixa_fundo_posicao";
  DROP TYPE "public"."enum__inicio_v_version_barra_fundo_tipo";
  DROP TYPE "public"."enum__inicio_v_version_barra_fundo_posicao";
  DROP TYPE "public"."enum__inicio_v_version_faixa_fundo_tipo";
  DROP TYPE "public"."enum__inicio_v_version_faixa_fundo_posicao";`)
}
