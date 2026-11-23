/*
  Warnings:

  - You are about to drop the column `isDeleted` on the `Booth` table. All the data in the column will be lost.
  - You are about to drop the column `isDeleted` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Booth" DROP COLUMN "isDeleted";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "isDeleted";
