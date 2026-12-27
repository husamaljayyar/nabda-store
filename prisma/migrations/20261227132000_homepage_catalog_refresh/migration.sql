-- Align featured and low-stock catalog prices with the approved reference.
-- Only the listed Product rows are changed; stock and historical order snapshots remain untouched.
DO $$
DECLARE
  expected_products integer;
BEGIN
  SELECT COUNT(*)
    INTO expected_products
    FROM "Product"
   WHERE slug IN (
     'oud-sunset',
     'cedar-studio',
     'citrus-veil',
     'heritage-automatic',
     'monolith-38',
     'horizon-auto',
     'solstice-field',
     'classic-dial',
     'night-jasmine'
   );

  IF expected_products <> 9 THEN
    RAISE EXCEPTION
      'Expected 9 homepage catalog products, found %. No price or image changes were applied.',
      expected_products;
  END IF;
END $$;

UPDATE "Product"
   SET price = CASE slug
     WHEN 'cedar-studio' THEN 195.00
     WHEN 'citrus-veil' THEN 125.00
     WHEN 'heritage-automatic' THEN 740.00
     WHEN 'monolith-38' THEN 420.00
     WHEN 'horizon-auto' THEN 390.00
     WHEN 'solstice-field' THEN 520.00
     WHEN 'classic-dial' THEN 550.00
     WHEN 'night-jasmine' THEN 165.00
     ELSE price
   END,
   image = CASE slug
     WHEN 'oud-sunset' THEN 'https://images.pexels.com/photos/11441227/pexels-photo-11441227.jpeg?auto=compress&cs=tinysrgb&w=1200'
     WHEN 'cedar-studio' THEN 'https://images.pexels.com/photos/15574229/pexels-photo-15574229.jpeg?auto=compress&cs=tinysrgb&w=1200'
     ELSE image
   END
 WHERE slug IN (
   'oud-sunset',
   'cedar-studio',
   'citrus-veil',
   'heritage-automatic',
   'monolith-38',
   'horizon-auto',
   'solstice-field',
   'classic-dial',
   'night-jasmine'
 );
