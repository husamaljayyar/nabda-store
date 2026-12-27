-- Apply generated Nabda-branded perfume photographs to the six existing perfume SKUs.
-- Only Product.image changes. Prices, inventory, attributes, and historical order snapshots remain untouched.
DO $$
DECLARE
  fragrance_count integer;
BEGIN
  SELECT COUNT(*)
    INTO fragrance_count
    FROM "Product"
   WHERE slug IN (
     'cedar-studio',
     'citrus-veil',
     'oud-sunset',
     'amber-cedar',
     'white-musk',
     'night-jasmine'
   );

  IF fragrance_count <> 6 THEN
    RAISE EXCEPTION
      'Expected six Nabda fragrance products, found %. No product images were changed.',
      fragrance_count;
  END IF;
END $$;

UPDATE "Product"
   SET image = CASE slug
     WHEN 'cedar-studio' THEN '/images/products/nabda-cedar-studio.webp'
     WHEN 'citrus-veil' THEN '/images/products/nabda-citrus-veil.webp'
     WHEN 'oud-sunset' THEN '/images/products/nabda-oud-sunset.webp'
     WHEN 'amber-cedar' THEN '/images/products/nabda-amber-cedar.webp'
     WHEN 'white-musk' THEN '/images/products/nabda-white-musk.webp'
     WHEN 'night-jasmine' THEN '/images/products/nabda-night-jasmine.webp'
   END
 WHERE slug IN (
   'cedar-studio',
   'citrus-veil',
   'oud-sunset',
   'amber-cedar',
   'white-musk',
   'night-jasmine'
 );
