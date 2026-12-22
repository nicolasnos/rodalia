-- Sellers may register as recurring based on how they currently operate.
-- Confirmed sales still promote casual sellers automatically and remain the
-- only source for sales counts, reviews, and earned verification.
DROP TRIGGER IF EXISTS "Seller_recurring_type_guard" ON "Seller";
DROP FUNCTION IF EXISTS protect_recurring_seller_type();
