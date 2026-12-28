-- Refresh only the photography for the two demo fragrance products.
-- Product descriptions, attributes, prices, stock, inventory, and orders remain unchanged.
UPDATE "Product"
SET "image" = CASE "slug"
  WHEN 'saffron-dusk' THEN 'https://images.pexels.com/photos/19262171/pexels-photo-19262171.jpeg?auto=compress&cs=tinysrgb&w=1200'
  WHEN 'velvet-saffron' THEN 'https://images.pexels.com/photos/33711974/pexels-photo-33711974.jpeg?auto=compress&cs=tinysrgb&w=1200'
END
WHERE "slug" IN ('saffron-dusk', 'velvet-saffron')
  AND "kind" = 'PERFUME';
