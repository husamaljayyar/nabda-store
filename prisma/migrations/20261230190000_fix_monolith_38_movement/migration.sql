-- Correct the stored movement for the Navy Dial Automatic 38 only.
-- Keep every other product attribute and product field unchanged.
UPDATE "Product"
SET "attributes" = jsonb_set("attributes", '{movement}', '"Automatic"'::jsonb, true)
WHERE "slug" = 'monolith-38'
  AND "kind" = 'WATCH'
  AND ("attributes"->>'movement') IS DISTINCT FROM 'Automatic';
