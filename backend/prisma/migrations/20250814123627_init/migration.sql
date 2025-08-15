-- DropForeignKey
ALTER TABLE "public"."Databases" DROP CONSTRAINT "Databases_admin_fkey";

-- DropForeignKey
ALTER TABLE "public"."data" DROP CONSTRAINT "data_db_id_fkey";

-- AddForeignKey
ALTER TABLE "public"."Databases" ADD CONSTRAINT "Databases_admin_fkey" FOREIGN KEY ("admin") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."data" ADD CONSTRAINT "data_db_id_fkey" FOREIGN KEY ("db_id") REFERENCES "public"."Databases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
