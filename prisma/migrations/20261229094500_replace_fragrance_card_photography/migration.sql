-- Refresh only the two fragrance product-photo references used in the homepage cards.
-- Product identity, prices, inventory, descriptions, orders and all other product fields remain unchanged.
UPDATE "Product"
SET "image" = 'https://images.pexels.com/photos/34077013/pexels-photo-34077013.jpeg?auto=compress&cs=tinysrgb&w=1200'
WHERE "slug" = 'velvet-saffron' AND "kind" = 'PERFUME';

UPDATE "Product"
SET "image" = 'https://images.pexels.com/photos/30455878/pexels-photo-30455878.jpeg?auto=compress&cs=tinysrgb&w=1200'
WHERE "slug" = 'saffron-dusk' AND "kind" = 'PERFUME';
