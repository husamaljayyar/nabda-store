-- Replace the third-party perfume photo with original Nabda-branded artwork.
-- Add one low-stock fragrance and one additional watch so homepage sections have complete,
-- non-overlapping allocations: 2 featured + 2 low-stock + 4 category collection items.
UPDATE "Product"
SET "image" = '/images/products/nabda-saffron-dusk.svg'
WHERE "slug" = 'saffron-dusk';

INSERT INTO "Product"
  ("slug", "name", "brand", "description", "kind", "price", "stock", "tag", "image", "attributes", "createdAt")
VALUES
  (
    'velvet-saffron',
    'Velvet Saffron',
    'Nabda',
    'A softly opulent blend of saffron, rose and suede over a warm amber base.',
    'PERFUME',
    135.00,
    4,
    NULL,
    '/images/products/nabda-velvet-saffron.svg',
    '{"size":"75 ml","family":"Amber Floral","notes":{"top":["Saffron","Pink pepper"],"heart":["Rose","Suede"],"base":["Amber","Tonka"]}}'::jsonb,
    TIMESTAMP '2026-11-13 00:00:00'
  ),
  (
    'meridian-automatic',
    'Meridian Automatic',
    'Nabda',
    'A refined automatic timepiece with a deep forest dial, polished steel case and leather strap.',
    'WATCH',
    685.00,
    9,
    'NEW',
    '/images/products/nabda-meridian-automatic.svg',
    '{"caseMm":40,"strap":"Brown leather","movement":"Automatic","waterResistance":"50 m"}'::jsonb,
    TIMESTAMP '2026-11-12 00:00:00'
  )
ON CONFLICT ("slug") DO NOTHING;
