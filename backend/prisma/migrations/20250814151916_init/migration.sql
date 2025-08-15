/*
  Warnings:

  - The `data` column on the `Databases` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "public"."Databases" DROP COLUMN "data",
ADD COLUMN     "data" JSONB[] DEFAULT ARRAY[]::JSONB[];
