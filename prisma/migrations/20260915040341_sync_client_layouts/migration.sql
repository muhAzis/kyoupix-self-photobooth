/*
  Warnings:

  - You are about to drop the column `layoutId` on the `Session` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Booth" ADD COLUMN     "accountId" TEXT;

-- AlterTable
ALTER TABLE "Session" DROP COLUMN "layoutId",
ADD COLUMN     "clientLayoutId" TEXT;

-- CreateTable
CREATE TABLE "Account" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClientLayout" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "customOverlayUrl" TEXT,
    "customElements" JSONB,

    CONSTRAINT "ClientLayout_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LayoutTemplate" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "photoCount" INTEGER NOT NULL,
    "baseOverlayUrl" TEXT,
    "baseElements" JSONB,

    CONSTRAINT "LayoutTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_BoothToClientLayout" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_BoothToClientLayout_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_BoothToClientLayout_B_index" ON "_BoothToClientLayout"("B");

-- AddForeignKey
ALTER TABLE "Booth" ADD CONSTRAINT "Booth_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClientLayout" ADD CONSTRAINT "ClientLayout_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClientLayout" ADD CONSTRAINT "ClientLayout_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "LayoutTemplate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_clientLayoutId_fkey" FOREIGN KEY ("clientLayoutId") REFERENCES "ClientLayout"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_BoothToClientLayout" ADD CONSTRAINT "_BoothToClientLayout_A_fkey" FOREIGN KEY ("A") REFERENCES "Booth"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_BoothToClientLayout" ADD CONSTRAINT "_BoothToClientLayout_B_fkey" FOREIGN KEY ("B") REFERENCES "ClientLayout"("id") ON DELETE CASCADE ON UPDATE CASCADE;
