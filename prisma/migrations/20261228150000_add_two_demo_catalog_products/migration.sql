-- Add two distinct portfolio catalog entries so both homepage collections can show four cards.
-- Keep this migration additive and idempotent; existing products, prices, stock and orders are untouched.
INSERT INTO "Product"
  ("slug", "name", "brand", "description", "kind", "price", "stock", "tag", "image", "attributes", "createdAt")
VALUES
  (
    'saffron-dusk',
    'Saffron Dusk',
    'Nabda',
    'A warm amber fragrance with saffron spice and a smooth, softly sweet finish.',
    'PERFUME',
    145.00,
    11,
    'NEW',
    'https://images.pexels.com/photos/33711974/pexels-photo-33711974.jpeg?auto=compress&cs=tinysrgb&w=1200',
    '{"size":"75 ml","family":"Amber Spicy","notes":{"top":["Saffron","Bergamot"],"heart":["Rose","Warm spices"],"base":["Amber","Vanilla"]}}'::jsonb,
    TIMESTAMP '2026-11-10 00:00:00'
  ),
  (
    'meridian-steel',
    'Meridian Steel',
    'Nabda',
    'A clean stainless-steel timepiece with a dark dial and balanced everyday proportions.',
    'WATCH',
    465.00,
    10,
    'NEW',
    'https://images.pexels.com/photos/38946976/pexels-photo-38946976.jpeg?auto=compress&cs=tinysrgb&w=1200',
    '{"caseMm":40,"strap":"Steel bracelet","movement":"Quartz","waterResistance":"50 m"}'::jsonb,
    TIMESTAMP '2026-11-10 00:00:00'
  )
ON CONFLICT ("slug") DO NOTHING;
