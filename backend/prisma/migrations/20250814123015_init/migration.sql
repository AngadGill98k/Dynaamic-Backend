/*
  Warnings:

  - The `sub_admin` column on the `Databases` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `members` column on the `Databases` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `db` on the `User` table. All the data in the column will be lost.
  - Added the required column `db_id` to the `data` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Databases" DROP COLUMN "sub_admin",
ADD COLUMN     "sub_admin" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
DROP COLUMN "members",
ADD COLUMN     "members" INTEGER[] DEFAULT ARRAY[]::INTEGER[];

-- AlterTable
ALTER TABLE "public"."User" DROP COLUMN "db";

-- AlterTable
ALTER TABLE "public"."data" ADD COLUMN     "db_id" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "public"."Databases" ADD CONSTRAINT "Databases_admin_fkey" FOREIGN KEY ("admin") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."data" ADD CONSTRAINT "data_db_id_fkey" FOREIGN KEY ("db_id") REFERENCES "public"."Databases"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
