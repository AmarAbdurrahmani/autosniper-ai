-- CreateEnum
CREATE TYPE "Plan" AS ENUM ('TRIAL', 'STARTER', 'PRO');

-- CreateEnum
CREATE TYPE "Country" AS ENUM ('CH', 'KS', 'AL');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "telegramId" TEXT NOT NULL,
    "username" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "trialEndsAt" TIMESTAMP(3) NOT NULL,
    "plan" "Plan" NOT NULL DEFAULT 'TRIAL',
    "loginCodeHash" TEXT,
    "loginCodeExpiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Filter" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "brand" TEXT NOT NULL,
    "model" TEXT NOT NULL DEFAULT '',
    "minYear" INTEGER NOT NULL,
    "maxPrice" INTEGER NOT NULL,
    "country" "Country" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Filter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SeenCar" (
    "id" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "market" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "km" INTEGER NOT NULL,
    "imageUrl" TEXT,
    "priceEur" INTEGER NOT NULL,
    "priceChf" INTEGER NOT NULL,
    "marketPriceChf" INTEGER NOT NULL,
    "profitEur" INTEGER NOT NULL,
    "isDeal" BOOLEAN NOT NULL DEFAULT false,
    "dealScore" INTEGER NOT NULL DEFAULT 0,
    "freshMfk" BOOLEAN NOT NULL DEFAULT false,
    "summary" TEXT NOT NULL DEFAULT '',
    "url" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SeenCar_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_telegramId_key" ON "User"("telegramId");

-- CreateIndex
CREATE INDEX "Filter_brand_model_idx" ON "Filter"("brand", "model");

-- CreateIndex
CREATE UNIQUE INDEX "Filter_userId_brand_model_minYear_maxPrice_country_key" ON "Filter"("userId", "brand", "model", "minYear", "maxPrice", "country");

-- CreateIndex
CREATE UNIQUE INDEX "SeenCar_externalId_key" ON "SeenCar"("externalId");

-- CreateIndex
CREATE INDEX "SeenCar_isDeal_createdAt_idx" ON "SeenCar"("isDeal", "createdAt");

-- AddForeignKey
ALTER TABLE "Filter" ADD CONSTRAINT "Filter_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
