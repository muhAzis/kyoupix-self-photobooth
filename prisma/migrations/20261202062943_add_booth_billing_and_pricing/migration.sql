-- CreateEnum
CREATE TYPE "BoothBillingType" AS ENUM ('PAID', 'TRIAL', 'BONUS', 'FREE');

-- CreateEnum
CREATE TYPE "BoothPricingMode" AS ENUM ('PAID', 'FREE');

-- AlterTable
ALTER TABLE "Booth" ADD COLUMN     "billingNotes" TEXT,
ADD COLUMN     "billingType" "BoothBillingType" NOT NULL DEFAULT 'PAID',
ADD COLUMN     "licenseExpiresAt" TIMESTAMP(3),
ADD COLUMN     "pricingMode" "BoothPricingMode" NOT NULL DEFAULT 'PAID';
