-- Vehicle registration city (department is derived through City).
ALTER TABLE "Vehicle" ADD COLUMN "plateCityId" UUID;
CREATE INDEX "Vehicle_plateCityId_idx" ON "Vehicle"("plateCityId");
ALTER TABLE "Vehicle"
ADD CONSTRAINT "Vehicle_plateCityId_fkey"
FOREIGN KEY ("plateCityId") REFERENCES "City"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

-- A generic marketplace represents seller-provided HTTPS links.
ALTER TABLE "Marketplace" ALTER COLUMN "baseUrl" DROP NOT NULL;

INSERT INTO "Marketplace" (
  "id", "slug", "name", "baseUrl", "urlPattern", "updatedAt"
)
VALUES (
  '00000000-0000-4000-8000-000000000001',
  'other-site',
  'Otro sitio',
  NULL,
  '^https://',
  CURRENT_TIMESTAMP
)
ON CONFLICT ("slug") DO UPDATE
SET
  "name" = EXCLUDED."name",
  "baseUrl" = EXCLUDED."baseUrl",
  "urlPattern" = EXCLUDED."urlPattern",
  "isActive" = true,
  "updatedAt" = CURRENT_TIMESTAMP;

WITH valid_links AS (
  SELECT
    vehicle.id AS "vehicleId",
    link.url,
    MIN(link.ord) AS first_order
  FROM "Vehicle" AS vehicle
  CROSS JOIN LATERAL UNNEST(
    COALESCE(vehicle."relevantLinks", ARRAY[]::TEXT[])
  ) WITH ORDINALITY AS link(url, ord)
  WHERE link.url ~ '^https://'
  GROUP BY vehicle.id, link.url
),
ordered_links AS (
  SELECT
    "vehicleId",
    url,
    ROW_NUMBER() OVER (
      PARTITION BY "vehicleId" ORDER BY first_order
    ) - 1 AS "sortOrder"
  FROM valid_links
)
INSERT INTO "VehicleExternalLink" (
  "id", "vehicleId", "marketplaceId", "url", "sortOrder", "updatedAt"
)
SELECT
  gen_random_uuid(),
  ordered_links."vehicleId",
  marketplace.id,
  ordered_links.url,
  ordered_links."sortOrder",
  CURRENT_TIMESTAMP
FROM ordered_links
CROSS JOIN "Marketplace" AS marketplace
WHERE marketplace.slug = 'other-site'
ON CONFLICT ("vehicleId", "url") DO NOTHING;

ALTER TABLE "Vehicle" DROP COLUMN "relevantLinks";

-- New photos live in Prisma Storage. Keep url nullable for legacy rows until
-- the bucket exists and those files can be backfilled.
ALTER TABLE "VehiclePhoto"
ALTER COLUMN "url" DROP NOT NULL,
ADD COLUMN "objectKey" VARCHAR(300),
ADD COLUMN "contentType" VARCHAR(80),
ADD COLUMN "byteSize" INTEGER,
ADD COLUMN "width" INTEGER,
ADD COLUMN "height" INTEGER;

CREATE UNIQUE INDEX "VehiclePhoto_objectKey_key"
ON "VehiclePhoto"("objectKey");

ALTER TABLE "VehiclePhoto"
ADD CONSTRAINT "VehiclePhoto_exactly_one_source_check"
CHECK (("url" IS NOT NULL) <> ("objectKey" IS NOT NULL)),
ADD CONSTRAINT "VehiclePhoto_objectKey_format_check"
CHECK (
  "objectKey" IS NULL
  OR "objectKey" ~ '^vehicles/[0-9a-f-]+/[0-9a-f-]+\.webp$'
),
ADD CONSTRAINT "VehiclePhoto_storage_metadata_check"
CHECK (
  "objectKey" IS NULL
  OR (
    "contentType" = 'image/webp'
    AND "byteSize" > 0
    AND "width" > 0
    AND "height" > 0
  )
);
