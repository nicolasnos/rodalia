-- Local uploads are used during the pilot. Keep arbitrary relative paths out.
ALTER TABLE "VehiclePhoto"
DROP CONSTRAINT "VehiclePhoto_url_https_check";

ALTER TABLE "VehiclePhoto"
ADD CONSTRAINT "VehiclePhoto_url_safe_check"
CHECK ("url" ~ '^https://' OR "url" ~ '^/uploads/vehicles/[0-9a-f-]+\.(jpg|png|webp)$');
