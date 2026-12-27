-- Keep the homepage low-stock prices aligned with the approved reference image.
-- Only Product.price changes; inventory, product details, images and past orders are preserved.
DO $$
DECLARE
  expected_products integer;
BEGIN
  SELECT COUNT(*)
    INTO expected_products
    FROM "Product"
   WHERE slug IN ('horizon-auto', 'solstice-field', 'classic-dial', 'night-jasmine');

  IF expected_products <> 4 THEN
    RAISE EXCEPTION
      'Expected four low-stock reference products, found %. No product prices were changed.',
      expected_products;
  END IF;
END $$;

UPDATE "Product"
   SET price = CASE slug
     WHEN 'horizon-auto' THEN 390.00
     WHEN 'solstice-field' THEN 520.00
     WHEN 'classic-dial' THEN 550.00
     WHEN 'night-jasmine' THEN 165.00
   END
 WHERE slug IN ('horizon-auto', 'solstice-field', 'classic-dial', 'night-jasmine');
