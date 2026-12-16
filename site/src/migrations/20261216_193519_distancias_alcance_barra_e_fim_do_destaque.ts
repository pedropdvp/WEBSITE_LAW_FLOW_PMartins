import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_inicio_distancias_barra_para_destaque" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_inicio_distancias_barra_para_destaque_alcance" AS ENUM('inicio', 'todas');
  CREATE TYPE "public"."enum_inicio_distancias_fim_para_rodape" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum_inicio_distancias_fim_para_rodape_alcance" AS ENUM('inicio', 'todas');
  CREATE TYPE "public"."enum__inicio_v_version_distancias_barra_para_destaque" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__inicio_v_version_distancias_barra_para_destaque_alcance" AS ENUM('inicio', 'todas');
  CREATE TYPE "public"."enum__inicio_v_version_distancias_fim_para_rodape" AS ENUM('padrao', '0', '4', '8', '12', '16', '20', '24', '32', '40', '48', '56', '64', '80', '96', '128', '160');
  CREATE TYPE "public"."enum__inicio_v_version_distancias_fim_para_rodape_alcance" AS ENUM('inicio', 'todas');
  ALTER TABLE "inicio" ADD COLUMN "distancias_barra_para_destaque" "enum_inicio_distancias_barra_para_destaque" DEFAULT 'padrao';
  ALTER TABLE "inicio" ADD COLUMN "distancias_barra_para_destaque_alcance" "enum_inicio_distancias_barra_para_destaque_alcance" DEFAULT 'inicio';
  ALTER TABLE "inicio" ADD COLUMN "distancias_fim_para_rodape" "enum_inicio_distancias_fim_para_rodape" DEFAULT 'padrao';
  ALTER TABLE "inicio" ADD COLUMN "distancias_fim_para_rodape_alcance" "enum_inicio_distancias_fim_para_rodape_alcance" DEFAULT 'inicio';
  ALTER TABLE "_inicio_v" ADD COLUMN "version_distancias_barra_para_destaque" "enum__inicio_v_version_distancias_barra_para_destaque" DEFAULT 'padrao';
  ALTER TABLE "_inicio_v" ADD COLUMN "version_distancias_barra_para_destaque_alcance" "enum__inicio_v_version_distancias_barra_para_destaque_alcance" DEFAULT 'inicio';
  ALTER TABLE "_inicio_v" ADD COLUMN "version_distancias_fim_para_rodape" "enum__inicio_v_version_distancias_fim_para_rodape" DEFAULT 'padrao';
  ALTER TABLE "_inicio_v" ADD COLUMN "version_distancias_fim_para_rodape_alcance" "enum__inicio_v_version_distancias_fim_para_rodape_alcance" DEFAULT 'inicio';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "inicio" DROP COLUMN "distancias_barra_para_destaque";
  ALTER TABLE "inicio" DROP COLUMN "distancias_barra_para_destaque_alcance";
  ALTER TABLE "inicio" DROP COLUMN "distancias_fim_para_rodape";
  ALTER TABLE "inicio" DROP COLUMN "distancias_fim_para_rodape_alcance";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_distancias_barra_para_destaque";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_distancias_barra_para_destaque_alcance";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_distancias_fim_para_rodape";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_distancias_fim_para_rodape_alcance";
  DROP TYPE "public"."enum_inicio_distancias_barra_para_destaque";
  DROP TYPE "public"."enum_inicio_distancias_barra_para_destaque_alcance";
  DROP TYPE "public"."enum_inicio_distancias_fim_para_rodape";
  DROP TYPE "public"."enum_inicio_distancias_fim_para_rodape_alcance";
  DROP TYPE "public"."enum__inicio_v_version_distancias_barra_para_destaque";
  DROP TYPE "public"."enum__inicio_v_version_distancias_barra_para_destaque_alcance";
  DROP TYPE "public"."enum__inicio_v_version_distancias_fim_para_rodape";
  DROP TYPE "public"."enum__inicio_v_version_distancias_fim_para_rodape_alcance";`)
}
