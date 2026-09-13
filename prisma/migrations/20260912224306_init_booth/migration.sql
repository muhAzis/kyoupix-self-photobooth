-- CreateTable
CREATE TABLE "Booth" (
    "id" TEXT NOT NULL,
    "pairCode" TEXT,
    "pairCodeExpiry" TIMESTAMP(3),
    "isPaired" BOOLEAN NOT NULL DEFAULT false,
    "pairedAt" TIMESTAMP(3),
    "name" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Booth_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Booth_pairCode_key" ON "Booth"("pairCode");
