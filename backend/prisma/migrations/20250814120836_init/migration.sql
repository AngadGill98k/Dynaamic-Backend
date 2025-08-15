-- CreateTable
CREATE TABLE "public"."User" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "pass" TEXT NOT NULL,
    "mail" TEXT NOT NULL,
    "db" TEXT[],

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Databases" (
    "id" SERIAL NOT NULL,
    "db_name" TEXT NOT NULL,
    "admin" INTEGER NOT NULL,
    "sub_admin" INTEGER NOT NULL,
    "members" INTEGER NOT NULL,

    CONSTRAINT "Databases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."data" (
    "id" SERIAL NOT NULL,
    "data" JSONB NOT NULL,

    CONSTRAINT "data_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_mail_key" ON "public"."User"("mail");
