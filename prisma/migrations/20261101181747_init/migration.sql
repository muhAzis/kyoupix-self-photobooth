-- CreateEnum
CREATE TYPE "BoothLicenseType" AS ENUM ('LITE', 'PRO');

-- CreateEnum
CREATE TYPE "BoothStatus" AS ENUM ('ONLINE', 'OFFLINE', 'UNPAIRED', 'MAINTENANCE');

-- CreateEnum
CREATE TYPE "ImageType" AS ENUM ('RAW', 'LAYOUT');

-- CreateEnum
CREATE TYPE "SessionStatus" AS ENUM ('PENDING', 'PAID', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('SUPERADMIN', 'TENANT_OWNER', 'OPERATOR', 'CASHIER');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'INVITED', 'SUSPENDED');

-- CreateTable
CREATE TABLE "Booth" (
    "id" TEXT NOT NULL,
    "pairCode" TEXT,
    "pairCodeExpiry" TIMESTAMP(3),
    "isPaired" BOOLEAN NOT NULL DEFAULT false,
    "pairedAt" TIMESTAMP(3),
    "pairedDeviceInfo" TEXT,
    "lastPingAt" TIMESTAMP(3),
    "name" TEXT,
    "location" TEXT,
    "licenseType" "BoothLicenseType" NOT NULL DEFAULT 'LITE',
    "status" "BoothStatus" NOT NULL DEFAULT 'OFFLINE',
    "sessionSequence" INTEGER NOT NULL DEFAULT 0,
    "tenantId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Booth_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Image" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "imgType" "ImageType" NOT NULL DEFAULT 'RAW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Image_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClientLayout" (
    "id" TEXT NOT NULL,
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
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "boothId" TEXT NOT NULL,
    "status" "SessionStatus" NOT NULL DEFAULT 'PENDING',
    "currentStep" INTEGER NOT NULL DEFAULT 1,
    "clientLayoutId" TEXT,
    "paymentId" TEXT,
    "price" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "sessionStart" TIMESTAMP(3),
    "sessionEnd" TIMESTAMP(3),
    "qrisExpiredAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'TENANT_OWNER',
    "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
    "businessName" TEXT,
    "tenantId" TEXT,
    "invitedAt" TIMESTAMP(3),
    "lastActiveAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_BoothToClientLayout" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_BoothToClientLayout_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Booth_pairCode_key" ON "Booth"("pairCode");

-- CreateIndex
CREATE INDEX "Booth_tenantId_idx" ON "Booth"("tenantId");

-- CreateIndex
CREATE INDEX "Booth_status_idx" ON "Booth"("status");

-- CreateIndex
CREATE INDEX "Booth_licenseType_idx" ON "Booth"("licenseType");

-- CreateIndex
CREATE UNIQUE INDEX "Session_paymentId_key" ON "Session"("paymentId");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_tenantId_idx" ON "User"("tenantId");

-- CreateIndex
CREATE INDEX "User_role_status_idx" ON "User"("role", "status");

-- CreateIndex
CREATE INDEX "_BoothToClientLayout_B_index" ON "_BoothToClientLayout"("B");

-- AddForeignKey
ALTER TABLE "Booth" ADD CONSTRAINT "Booth_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Image" ADD CONSTRAINT "Image_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClientLayout" ADD CONSTRAINT "ClientLayout_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "LayoutTemplate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_boothId_fkey" FOREIGN KEY ("boothId") REFERENCES "Booth"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_clientLayoutId_fkey" FOREIGN KEY ("clientLayoutId") REFERENCES "ClientLayout"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_BoothToClientLayout" ADD CONSTRAINT "_BoothToClientLayout_A_fkey" FOREIGN KEY ("A") REFERENCES "Booth"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_BoothToClientLayout" ADD CONSTRAINT "_BoothToClientLayout_B_fkey" FOREIGN KEY ("B") REFERENCES "ClientLayout"("id") ON DELETE CASCADE ON UPDATE CASCADE;
