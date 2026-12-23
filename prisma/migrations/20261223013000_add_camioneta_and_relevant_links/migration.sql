-- AlterEnum
ALTER TYPE "VehicleType" ADD VALUE 'CAMIONETA';

-- AlterTable
ALTER TABLE "Vehicle" ADD COLUMN "relevantLinks" TEXT[] DEFAULT ARRAY[]::TEXT[];
