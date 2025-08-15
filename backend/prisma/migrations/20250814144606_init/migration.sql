/*
  Warnings:

  - You are about to drop the `data` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."data" DROP CONSTRAINT "data_db_id_fkey";

-- AlterTable
ALTER TABLE "public"."Databases" ADD COLUMN     "data" JSONB NOT NULL DEFAULT '{}';

-- DropTable
DROP TABLE "public"."data";
