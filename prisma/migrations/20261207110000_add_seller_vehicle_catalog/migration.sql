-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "SellerType" AS ENUM ('INDIVIDUAL', 'DEALERSHIP');

-- CreateEnum
CREATE TYPE "SellerStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "VehicleCondition" AS ENUM ('NEW', 'USED');

-- CreateEnum
CREATE TYPE "VehicleStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'RESERVED', 'SOLD', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "BodyType" AS ENUM ('SEDAN', 'HATCHBACK', 'SUV', 'PICKUP', 'COUPE', 'CONVERTIBLE', 'VAN', 'WAGON', 'OTHER');

-- CreateEnum
CREATE TYPE "FuelType" AS ENUM ('GASOLINE', 'DIESEL', 'HYBRID', 'PLUG_IN_HYBRID', 'ELECTRIC', 'LPG', 'OTHER');

-- CreateEnum
CREATE TYPE "TransmissionType" AS ENUM ('MANUAL', 'AUTOMATIC', 'CVT', 'DUAL_CLUTCH', 'OTHER');

-- CreateEnum
CREATE TYPE "DrivetrainType" AS ENUM ('FWD', 'RWD', 'AWD', 'FOUR_WD', 'OTHER');

-- CreateEnum
CREATE TYPE "ExternalLinkType" AS ENUM ('VIDEO', 'YOUTUBE', 'INSTAGRAM', 'FACEBOOK', 'WEBSITE', 'OTHER');

-- CreateTable
CREATE TABLE "Department" (
    "id" UUID NOT NULL,
    "daneCode" VARCHAR(2) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Department_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "City" (
    "id" UUID NOT NULL,
    "daneCode" VARCHAR(5) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "departmentId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "City_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Seller" (
    "id" UUID NOT NULL,
    "type" "SellerType" NOT NULL,
    "status" "SellerStatus" NOT NULL DEFAULT 'ACTIVE',
    "displayName" VARCHAR(120) NOT NULL,
    "legalName" VARCHAR(160),
    "description" TEXT,
    "profileImageUrl" TEXT,
    "email" VARCHAR(254),
    "phone" VARCHAR(30),
    "whatsapp" VARCHAR(30),
    "websiteUrl" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "ratingAverage" DECIMAL(2,1) NOT NULL DEFAULT 0,
    "completedSales" INTEGER NOT NULL DEFAULT 0,
    "cityId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Seller_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Vehicle" (
    "id" UUID NOT NULL,
    "sellerId" UUID NOT NULL,
    "cityId" UUID NOT NULL,
    "slug" VARCHAR(180) NOT NULL,
    "status" "VehicleStatus" NOT NULL DEFAULT 'DRAFT',
    "condition" "VehicleCondition" NOT NULL DEFAULT 'USED',
    "make" VARCHAR(80) NOT NULL,
    "model" VARCHAR(80) NOT NULL,
    "trim" VARCHAR(100),
    "year" SMALLINT NOT NULL,
    "bodyType" "BodyType" NOT NULL,
    "description" TEXT NOT NULL,
    "mileageKm" INTEGER NOT NULL,
    "engineDescription" VARCHAR(120),
    "engineDisplacementCc" INTEGER,
    "cylinders" SMALLINT,
    "horsepower" INTEGER,
    "fuelType" "FuelType" NOT NULL,
    "transmission" "TransmissionType" NOT NULL,
    "drivetrain" "DrivetrainType",
    "exteriorColor" VARCHAR(60) NOT NULL,
    "interiorColor" VARCHAR(60),
    "doors" SMALLINT,
    "seats" SMALLINT,
    "ownersCount" SMALLINT,
    "vin" VARCHAR(17),
    "licensePlate" VARCHAR(10),
    "price" DECIMAL(14,2) NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'COP',
    "isNegotiable" BOOLEAN NOT NULL DEFAULT false,
    "acceptsTrade" BOOLEAN NOT NULL DEFAULT false,
    "features" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "publishedAt" TIMESTAMP(3),
    "soldAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Vehicle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VehiclePhoto" (
    "id" UUID NOT NULL,
    "vehicleId" UUID NOT NULL,
    "url" TEXT NOT NULL,
    "altText" VARCHAR(180),
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VehiclePhoto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VehicleExternalLink" (
    "id" UUID NOT NULL,
    "vehicleId" UUID NOT NULL,
    "type" "ExternalLinkType" NOT NULL DEFAULT 'OTHER',
    "label" VARCHAR(100),
    "url" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VehicleExternalLink_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Department_daneCode_key" ON "Department"("daneCode");

-- CreateIndex
CREATE INDEX "Department_name_idx" ON "Department"("name");

-- CreateIndex
CREATE UNIQUE INDEX "City_daneCode_key" ON "City"("daneCode");

-- CreateIndex
CREATE INDEX "City_departmentId_name_idx" ON "City"("departmentId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "Seller_email_key" ON "Seller"("email");

-- CreateIndex
CREATE INDEX "Seller_cityId_status_idx" ON "Seller"("cityId", "status");

-- CreateIndex
CREATE INDEX "Seller_type_status_idx" ON "Seller"("type", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Vehicle_slug_key" ON "Vehicle"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Vehicle_vin_key" ON "Vehicle"("vin");

-- CreateIndex
CREATE UNIQUE INDEX "Vehicle_licensePlate_key" ON "Vehicle"("licensePlate");

-- CreateIndex
CREATE INDEX "Vehicle_sellerId_status_idx" ON "Vehicle"("sellerId", "status");

-- CreateIndex
CREATE INDEX "Vehicle_cityId_status_idx" ON "Vehicle"("cityId", "status");

-- CreateIndex
CREATE INDEX "Vehicle_make_model_year_idx" ON "Vehicle"("make", "model", "year");

-- CreateIndex
CREATE INDEX "Vehicle_status_price_idx" ON "Vehicle"("status", "price");

-- CreateIndex
CREATE INDEX "Vehicle_status_fuelType_idx" ON "Vehicle"("status", "fuelType");

-- CreateIndex
CREATE INDEX "Vehicle_status_transmission_idx" ON "Vehicle"("status", "transmission");

-- CreateIndex
CREATE INDEX "Vehicle_status_publishedAt_idx" ON "Vehicle"("status", "publishedAt");

-- CreateIndex
CREATE INDEX "VehiclePhoto_vehicleId_isPrimary_idx" ON "VehiclePhoto"("vehicleId", "isPrimary");

-- CreateIndex
CREATE UNIQUE INDEX "VehiclePhoto_vehicleId_sortOrder_key" ON "VehiclePhoto"("vehicleId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "VehiclePhoto_vehicleId_url_key" ON "VehiclePhoto"("vehicleId", "url");

-- CreateIndex
CREATE INDEX "VehicleExternalLink_vehicleId_type_idx" ON "VehicleExternalLink"("vehicleId", "type");

-- CreateIndex
CREATE UNIQUE INDEX "VehicleExternalLink_vehicleId_sortOrder_key" ON "VehicleExternalLink"("vehicleId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "VehicleExternalLink_vehicleId_url_key" ON "VehicleExternalLink"("vehicleId", "url");

-- AddForeignKey
ALTER TABLE "City" ADD CONSTRAINT "City_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Seller" ADD CONSTRAINT "Seller_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "City"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vehicle" ADD CONSTRAINT "Vehicle_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "Seller"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vehicle" ADD CONSTRAINT "Vehicle_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "City"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VehiclePhoto" ADD CONSTRAINT "VehiclePhoto_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VehicleExternalLink" ADD CONSTRAINT "VehicleExternalLink_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Domain constraints not representable in the Prisma schema
ALTER TABLE "Department"
ADD CONSTRAINT "Department_daneCode_format_check"
CHECK ("daneCode" ~ '^[0-9]{2}$');

ALTER TABLE "City"
ADD CONSTRAINT "City_daneCode_format_check"
CHECK ("daneCode" ~ '^[0-9]{5}$');

ALTER TABLE "Seller"
ADD CONSTRAINT "Seller_ratingAverage_range_check"
CHECK ("ratingAverage" >= 0 AND "ratingAverage" <= 5),
ADD CONSTRAINT "Seller_completedSales_nonnegative_check"
CHECK ("completedSales" >= 0);

ALTER TABLE "Vehicle"
ADD CONSTRAINT "Vehicle_year_range_check"
CHECK ("year" BETWEEN 1886 AND 2100),
ADD CONSTRAINT "Vehicle_mileageKm_nonnegative_check"
CHECK ("mileageKm" >= 0),
ADD CONSTRAINT "Vehicle_engineDisplacementCc_positive_check"
CHECK ("engineDisplacementCc" IS NULL OR "engineDisplacementCc" > 0),
ADD CONSTRAINT "Vehicle_cylinders_positive_check"
CHECK ("cylinders" IS NULL OR "cylinders" > 0),
ADD CONSTRAINT "Vehicle_horsepower_positive_check"
CHECK ("horsepower" IS NULL OR "horsepower" > 0),
ADD CONSTRAINT "Vehicle_doors_range_check"
CHECK ("doors" IS NULL OR "doors" BETWEEN 1 AND 10),
ADD CONSTRAINT "Vehicle_seats_range_check"
CHECK ("seats" IS NULL OR "seats" BETWEEN 1 AND 20),
ADD CONSTRAINT "Vehicle_ownersCount_nonnegative_check"
CHECK ("ownersCount" IS NULL OR "ownersCount" >= 0),
ADD CONSTRAINT "Vehicle_price_positive_check"
CHECK ("price" > 0),
ADD CONSTRAINT "Vehicle_currency_format_check"
CHECK ("currency" ~ '^[A-Z]{3}$'),
ADD CONSTRAINT "Vehicle_soldAt_order_check"
CHECK ("soldAt" IS NULL OR "soldAt" >= "createdAt");

ALTER TABLE "VehiclePhoto"
ADD CONSTRAINT "VehiclePhoto_sortOrder_nonnegative_check"
CHECK ("sortOrder" >= 0);

ALTER TABLE "VehicleExternalLink"
ADD CONSTRAINT "VehicleExternalLink_sortOrder_nonnegative_check"
CHECK ("sortOrder" >= 0);

-- PostgreSQL partial indexes ensure only one primary photo per vehicle.
CREATE UNIQUE INDEX "VehiclePhoto_one_primary_per_vehicle_key"
ON "VehiclePhoto" ("vehicleId")
WHERE "isPrimary" = true;
