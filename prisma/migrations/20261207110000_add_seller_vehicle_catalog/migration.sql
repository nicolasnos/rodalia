-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'DISABLED');

-- CreateEnum
CREATE TYPE "SellerType" AS ENUM ('CASUAL', 'RECURRING', 'DEALERSHIP');

-- CreateEnum
CREATE TYPE "SellerStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "SellerPlan" AS ENUM ('FREE', 'PRO');

-- CreateEnum
CREATE TYPE "VehicleType" AS ENUM ('CAR', 'MOTORCYCLE');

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
CREATE TYPE "SaleStatus" AS ENUM ('PENDING', 'CONFIRMED', 'REJECTED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "SaleConfirmationSource" AS ENUM ('BUYER', 'ADMIN');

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
CREATE TABLE "Neighborhood" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "cityId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Neighborhood_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
    "emailVerifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Seller" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "type" "SellerType" NOT NULL DEFAULT 'CASUAL',
    "status" "SellerStatus" NOT NULL DEFAULT 'ACTIVE',
    "plan" "SellerPlan" NOT NULL DEFAULT 'FREE',
    "planExpiresAt" TIMESTAMP(3),
    "displayName" VARCHAR(120) NOT NULL,
    "legalName" VARCHAR(160),
    "description" TEXT,
    "profileImageUrl" TEXT,
    "phone" VARCHAR(30),
    "whatsapp" VARCHAR(30),
    "websiteUrl" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "cityId" UUID NOT NULL,
    "neighborhoodId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Seller_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Vehicle" (
    "id" UUID NOT NULL,
    "sellerId" UUID NOT NULL,
    "cityId" UUID NOT NULL,
    "neighborhoodId" UUID,
    "slug" VARCHAR(180) NOT NULL,
    "status" "VehicleStatus" NOT NULL DEFAULT 'DRAFT',
    "vehicleType" "VehicleType" NOT NULL,
    "condition" "VehicleCondition" NOT NULL DEFAULT 'USED',
    "make" VARCHAR(80) NOT NULL,
    "model" VARCHAR(80) NOT NULL,
    "trim" VARCHAR(100),
    "year" SMALLINT NOT NULL,
    "bodyType" "BodyType",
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
    "confirmedSaleId" UUID,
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
CREATE TABLE "Marketplace" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(50) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "baseUrl" TEXT NOT NULL,
    "urlPattern" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Marketplace_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VehicleExternalLink" (
    "id" UUID NOT NULL,
    "vehicleId" UUID NOT NULL,
    "marketplaceId" UUID NOT NULL,
    "url" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VehicleExternalLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlatformSettings" (
    "id" VARCHAR(30) NOT NULL DEFAULT 'default',
    "recurringSalesThreshold" INTEGER NOT NULL DEFAULT 4,
    "recurringWindowDays" INTEGER NOT NULL DEFAULT 183,
    "confirmationExpiryDays" INTEGER NOT NULL DEFAULT 7,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlatformSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Sale" (
    "id" UUID NOT NULL,
    "vehicleId" UUID NOT NULL,
    "status" "SaleStatus" NOT NULL DEFAULT 'PENDING',
    "buyerDisplayName" VARCHAR(80) NOT NULL,
    "buyerPhone" VARCHAR(30) NOT NULL,
    "confirmationTokenHash" VARCHAR(128) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "tokenUsedAt" TIMESTAMP(3),
    "confirmedAt" TIMESTAMP(3),
    "rejectedAt" TIMESTAMP(3),
    "confirmationSource" "SaleConfirmationSource",
    "adminNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Sale_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Review" (
    "id" UUID NOT NULL,
    "saleId" UUID NOT NULL,
    "rating" SMALLINT NOT NULL,
    "comment" TEXT,
    "vehicleAsDescribed" BOOLEAN NOT NULL,
    "communicationClear" BOOLEAN NOT NULL,
    "documentsInOrder" BOOLEAN NOT NULL,
    "wouldRecommendSeller" BOOLEAN NOT NULL,
    "sellerResponse" TEXT,
    "sellerRespondedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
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
CREATE UNIQUE INDEX "Neighborhood_cityId_name_key" ON "Neighborhood"("cityId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Seller_userId_key" ON "Seller"("userId");

-- CreateIndex
CREATE INDEX "Seller_cityId_status_idx" ON "Seller"("cityId", "status");

-- CreateIndex
CREATE INDEX "Seller_neighborhoodId_status_idx" ON "Seller"("neighborhoodId", "status");

-- CreateIndex
CREATE INDEX "Seller_type_status_idx" ON "Seller"("type", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Vehicle_slug_key" ON "Vehicle"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Vehicle_confirmedSaleId_key" ON "Vehicle"("confirmedSaleId");

-- CreateIndex
CREATE INDEX "Vehicle_sellerId_status_idx" ON "Vehicle"("sellerId", "status");

-- CreateIndex
CREATE INDEX "Vehicle_cityId_status_idx" ON "Vehicle"("cityId", "status");

-- CreateIndex
CREATE INDEX "Vehicle_neighborhoodId_status_idx" ON "Vehicle"("neighborhoodId", "status");

-- CreateIndex
CREATE INDEX "Vehicle_make_model_year_idx" ON "Vehicle"("make", "model", "year");

-- CreateIndex
CREATE INDEX "Vehicle_vehicleType_status_idx" ON "Vehicle"("vehicleType", "status");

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
CREATE UNIQUE INDEX "Marketplace_slug_key" ON "Marketplace"("slug");

-- CreateIndex
CREATE INDEX "VehicleExternalLink_marketplaceId_idx" ON "VehicleExternalLink"("marketplaceId");

-- CreateIndex
CREATE UNIQUE INDEX "VehicleExternalLink_vehicleId_sortOrder_key" ON "VehicleExternalLink"("vehicleId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "VehicleExternalLink_vehicleId_url_key" ON "VehicleExternalLink"("vehicleId", "url");

-- CreateIndex
CREATE UNIQUE INDEX "Sale_confirmationTokenHash_key" ON "Sale"("confirmationTokenHash");

-- CreateIndex
CREATE INDEX "Sale_vehicleId_status_idx" ON "Sale"("vehicleId", "status");

-- CreateIndex
CREATE INDEX "Sale_status_expiresAt_idx" ON "Sale"("status", "expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "Review_saleId_key" ON "Review"("saleId");

-- AddForeignKey
ALTER TABLE "City" ADD CONSTRAINT "City_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Neighborhood" ADD CONSTRAINT "Neighborhood_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "City"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Seller" ADD CONSTRAINT "Seller_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Seller" ADD CONSTRAINT "Seller_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "City"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Seller" ADD CONSTRAINT "Seller_neighborhoodId_fkey" FOREIGN KEY ("neighborhoodId") REFERENCES "Neighborhood"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vehicle" ADD CONSTRAINT "Vehicle_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "Seller"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vehicle" ADD CONSTRAINT "Vehicle_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "City"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vehicle" ADD CONSTRAINT "Vehicle_neighborhoodId_fkey" FOREIGN KEY ("neighborhoodId") REFERENCES "Neighborhood"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vehicle" ADD CONSTRAINT "Vehicle_confirmedSaleId_fkey" FOREIGN KEY ("confirmedSaleId") REFERENCES "Sale"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VehiclePhoto" ADD CONSTRAINT "VehiclePhoto_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VehicleExternalLink" ADD CONSTRAINT "VehicleExternalLink_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VehicleExternalLink" ADD CONSTRAINT "VehicleExternalLink_marketplaceId_fkey" FOREIGN KEY ("marketplaceId") REFERENCES "Marketplace"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sale" ADD CONSTRAINT "Sale_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_saleId_fkey" FOREIGN KEY ("saleId") REFERENCES "Sale"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Domain constraints not representable in the Prisma schema
ALTER TABLE "Department"
ADD CONSTRAINT "Department_daneCode_format_check"
CHECK ("daneCode" ~ '^[0-9]{2}$');

ALTER TABLE "City"
ADD CONSTRAINT "City_daneCode_format_check"
CHECK ("daneCode" ~ '^[0-9]{5}$');

ALTER TABLE "User"
ADD CONSTRAINT "User_email_normalized_check"
CHECK ("email" = lower("email")),
ADD CONSTRAINT "User_passwordHash_not_empty_check"
CHECK (length(trim("passwordHash")) > 0);

ALTER TABLE "Seller"
ADD CONSTRAINT "Seller_pro_plan_expiry_check"
CHECK ("plan" <> 'PRO' OR "planExpiresAt" IS NOT NULL),
ADD CONSTRAINT "Seller_profileImageUrl_https_check"
CHECK ("profileImageUrl" IS NULL OR "profileImageUrl" ~ '^https://'),
ADD CONSTRAINT "Seller_websiteUrl_https_check"
CHECK ("websiteUrl" IS NULL OR "websiteUrl" ~ '^https://');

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
ADD CONSTRAINT "Vehicle_car_bodyType_check"
CHECK ("vehicleType" <> 'CAR' OR "bodyType" IS NOT NULL),
ADD CONSTRAINT "Vehicle_vin_format_check"
CHECK ("vin" IS NULL OR ("vin" = upper("vin") AND length("vin") = 17)),
ADD CONSTRAINT "Vehicle_licensePlate_normalized_check"
CHECK ("licensePlate" IS NULL OR "licensePlate" = upper("licensePlate")),
ADD CONSTRAINT "Vehicle_publishedAt_required_check"
CHECK ("status" <> 'PUBLISHED' OR "publishedAt" IS NOT NULL),
ADD CONSTRAINT "Vehicle_sold_fields_required_check"
CHECK (
  "status" <> 'SOLD'
  OR ("soldAt" IS NOT NULL AND "confirmedSaleId" IS NOT NULL)
),
ADD CONSTRAINT "Vehicle_soldAt_order_check"
CHECK ("soldAt" IS NULL OR "soldAt" >= "createdAt");

ALTER TABLE "VehiclePhoto"
ADD CONSTRAINT "VehiclePhoto_url_https_check"
CHECK ("url" ~ '^https://'),
ADD CONSTRAINT "VehiclePhoto_sortOrder_nonnegative_check"
CHECK ("sortOrder" >= 0);

ALTER TABLE "Marketplace"
ADD CONSTRAINT "Marketplace_baseUrl_https_check"
CHECK ("baseUrl" ~ '^https://'),
ADD CONSTRAINT "Marketplace_urlPattern_not_empty_check"
CHECK (length(trim("urlPattern")) > 0);

ALTER TABLE "VehicleExternalLink"
ADD CONSTRAINT "VehicleExternalLink_url_https_check"
CHECK ("url" ~ '^https://'),
ADD CONSTRAINT "VehicleExternalLink_sortOrder_nonnegative_check"
CHECK ("sortOrder" >= 0);

ALTER TABLE "PlatformSettings"
ADD CONSTRAINT "PlatformSettings_recurringSalesThreshold_positive_check"
CHECK ("recurringSalesThreshold" > 0),
ADD CONSTRAINT "PlatformSettings_recurringWindowDays_positive_check"
CHECK ("recurringWindowDays" > 0),
ADD CONSTRAINT "PlatformSettings_confirmationExpiryDays_positive_check"
CHECK ("confirmationExpiryDays" > 0);

ALTER TABLE "Sale"
ADD CONSTRAINT "Sale_expiry_order_check"
CHECK ("expiresAt" > "createdAt"),
ADD CONSTRAINT "Sale_confirmed_fields_check"
CHECK (
  "status" <> 'CONFIRMED'
  OR ("confirmedAt" IS NOT NULL AND "confirmationSource" IS NOT NULL)
),
ADD CONSTRAINT "Sale_buyer_confirmation_used_token_check"
CHECK (
  "status" <> 'CONFIRMED'
  OR "confirmationSource" <> 'BUYER'
  OR "tokenUsedAt" IS NOT NULL
),
ADD CONSTRAINT "Sale_admin_confirmation_note_check"
CHECK (
  "status" <> 'CONFIRMED'
  OR "confirmationSource" <> 'ADMIN'
  OR ("adminNote" IS NOT NULL AND length(trim("adminNote")) > 0)
),
ADD CONSTRAINT "Sale_rejectedAt_required_check"
CHECK ("status" <> 'REJECTED' OR "rejectedAt" IS NOT NULL);

ALTER TABLE "Review"
ADD CONSTRAINT "Review_rating_range_check"
CHECK ("rating" BETWEEN 1 AND 5),
ADD CONSTRAINT "Review_seller_response_fields_check"
CHECK (
  ("sellerResponse" IS NULL AND "sellerRespondedAt" IS NULL)
  OR ("sellerResponse" IS NOT NULL AND "sellerRespondedAt" IS NOT NULL)
);

CREATE FUNCTION validate_external_marketplace_link()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  marketplace_pattern text;
  marketplace_active boolean;
BEGIN
  SELECT "urlPattern", "isActive"
  INTO marketplace_pattern, marketplace_active
  FROM "Marketplace"
  WHERE "id" = NEW."marketplaceId";

  IF marketplace_active IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'External links require an active allowed marketplace';
  END IF;

  IF NEW."url" !~ marketplace_pattern THEN
    RAISE EXCEPTION 'External link does not match the marketplace URL pattern';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER "VehicleExternalLink_marketplace_guard"
BEFORE INSERT OR UPDATE OF "marketplaceId", "url"
ON "VehicleExternalLink"
FOR EACH ROW
EXECUTE FUNCTION validate_external_marketplace_link();

CREATE FUNCTION seller_qualifies_as_recurring(seller_id uuid)
RETURNS boolean
LANGUAGE plpgsql
AS $$
DECLARE
  sales_threshold integer := 4;
  window_days integer := 183;
  confirmed_sales integer;
BEGIN
  SELECT "recurringSalesThreshold", "recurringWindowDays"
  INTO sales_threshold, window_days
  FROM "PlatformSettings"
  WHERE "id" = 'default';

  sales_threshold := COALESCE(sales_threshold, 4);
  window_days := COALESCE(window_days, 183);

  SELECT count(*)
  INTO confirmed_sales
  FROM "Sale"
  JOIN "Vehicle" ON "Vehicle"."id" = "Sale"."vehicleId"
  WHERE "Vehicle"."sellerId" = seller_id
    AND "Sale"."status" = 'CONFIRMED'
    AND "Sale"."confirmedAt" >= CURRENT_TIMESTAMP - make_interval(days => window_days);

  RETURN confirmed_sales >= sales_threshold;
END;
$$;

CREATE FUNCTION protect_recurring_seller_type()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW."type" = 'RECURRING'
    AND (TG_OP = 'INSERT' OR OLD."type" <> 'RECURRING')
    AND NOT seller_qualifies_as_recurring(NEW."id")
  THEN
    RAISE EXCEPTION 'Recurring seller status must be earned through confirmed sales';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER "Seller_recurring_type_guard"
BEFORE INSERT OR UPDATE OF "type"
ON "Seller"
FOR EACH ROW
EXECUTE FUNCTION protect_recurring_seller_type();

CREATE FUNCTION promote_recurring_seller()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  sale_seller_id uuid;
BEGIN
  IF NEW."status" = 'CONFIRMED'
    AND (TG_OP = 'INSERT' OR OLD."status" <> 'CONFIRMED')
  THEN
    SELECT "sellerId"
    INTO sale_seller_id
    FROM "Vehicle"
    WHERE "id" = NEW."vehicleId";

    IF seller_qualifies_as_recurring(sale_seller_id) THEN
      UPDATE "Seller"
      SET "type" = 'RECURRING'
      WHERE "id" = sale_seller_id
        AND "type" = 'CASUAL';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER "Sale_promote_recurring_seller"
AFTER INSERT OR UPDATE OF "status"
ON "Sale"
FOR EACH ROW
EXECUTE FUNCTION promote_recurring_seller();

CREATE FUNCTION validate_neighborhood_city()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW."neighborhoodId" IS NOT NULL AND NOT EXISTS (
    SELECT 1
    FROM "Neighborhood"
    WHERE "Neighborhood"."id" = NEW."neighborhoodId"
      AND "Neighborhood"."cityId" = NEW."cityId"
  ) THEN
    RAISE EXCEPTION 'Neighborhood must belong to the selected city';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER "Seller_neighborhood_city_guard"
BEFORE INSERT OR UPDATE OF "cityId", "neighborhoodId"
ON "Seller"
FOR EACH ROW
EXECUTE FUNCTION validate_neighborhood_city();

CREATE TRIGGER "Vehicle_neighborhood_city_guard"
BEFORE INSERT OR UPDATE OF "cityId", "neighborhoodId"
ON "Vehicle"
FOR EACH ROW
EXECUTE FUNCTION validate_neighborhood_city();

-- Partial indexes protect recurrent inventory without blocking resale history.
CREATE UNIQUE INDEX "Vehicle_active_plate_key"
ON "Vehicle" ("licensePlate")
WHERE
  "licensePlate" IS NOT NULL
  AND "status" IN ('DRAFT', 'PUBLISHED', 'RESERVED');

CREATE UNIQUE INDEX "Vehicle_active_vin_key"
ON "Vehicle" ("vin")
WHERE
  "vin" IS NOT NULL
  AND "status" IN ('DRAFT', 'PUBLISHED', 'RESERVED');

CREATE UNIQUE INDEX "VehiclePhoto_one_primary_per_vehicle_key"
ON "VehiclePhoto" ("vehicleId")
WHERE "isPrimary" = true;

CREATE UNIQUE INDEX "Sale_one_pending_per_vehicle_key"
ON "Sale" ("vehicleId")
WHERE "status" = 'PENDING';

CREATE UNIQUE INDEX "Sale_one_confirmed_per_vehicle_key"
ON "Sale" ("vehicleId")
WHERE "status" = 'CONFIRMED';

-- Cross-table guards keep sold vehicles and reviews tied to confirmed sales.
CREATE FUNCTION validate_vehicle_confirmed_sale()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW."status" = 'SOLD' AND NOT EXISTS (
    SELECT 1
    FROM "Sale"
    WHERE "Sale"."id" = NEW."confirmedSaleId"
      AND "Sale"."vehicleId" = NEW."id"
      AND "Sale"."status" = 'CONFIRMED'
  ) THEN
    RAISE EXCEPTION 'A sold vehicle must reference its own confirmed sale';
  END IF;

  RETURN NEW;
END;
$$;

CREATE CONSTRAINT TRIGGER "Vehicle_confirmed_sale_guard"
AFTER INSERT OR UPDATE OF "status", "confirmedSaleId"
ON "Vehicle"
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW
EXECUTE FUNCTION validate_vehicle_confirmed_sale();

CREATE FUNCTION protect_linked_confirmed_sale()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW."status" <> 'CONFIRMED' AND EXISTS (
    SELECT 1
    FROM "Vehicle"
    WHERE "Vehicle"."confirmedSaleId" = NEW."id"
  ) THEN
    RAISE EXCEPTION 'A sale linked to a sold vehicle must remain confirmed';
  END IF;

  RETURN NEW;
END;
$$;

CREATE CONSTRAINT TRIGGER "Sale_linked_status_guard"
AFTER UPDATE OF "status"
ON "Sale"
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW
EXECUTE FUNCTION protect_linked_confirmed_sale();

CREATE FUNCTION validate_review_confirmed_sale()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM "Sale"
    WHERE "Sale"."id" = NEW."saleId"
      AND "Sale"."status" = 'CONFIRMED'
  ) THEN
    RAISE EXCEPTION 'A review requires a confirmed sale';
  END IF;

  RETURN NEW;
END;
$$;

CREATE CONSTRAINT TRIGGER "Review_confirmed_sale_guard"
AFTER INSERT OR UPDATE OF "saleId"
ON "Review"
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW
EXECUTE FUNCTION validate_review_confirmed_sale();
