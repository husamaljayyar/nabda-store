-- Replace the food-like lemon still life with a fragrance-specific blank-label product photograph.
-- Only the Citrus Veil image reference changes; prices, stock, product attributes and historical orders remain untouched.
DO $$
DECLARE
  product_count integer;
BEGIN
  SELECT COUNT(*)
    INTO product_count
    FROM "Product"
   WHERE slug = 'citrus-veil';

  IF product_count <> 1 THEN
    RAISE EXCEPTION
      'Expected exactly one Citrus Veil product, found %. No image was changed.',
      product_count;
  END IF;
END $$;

UPDATE "Product"
   SET image = 'https://images.pexels.com/photos/8361545/pexels-photo-8361545.jpeg?auto=compress&cs=tinysrgb&w=1200'
 WHERE slug = 'citrus-veil';
