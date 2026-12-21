# Nabda Store — Visual Polish (15 December 2026)

## What changed
- Kept the animated Hero watch completely unchanged.
- Replaced the visible `Account` word with a compact, icon-only, accessible account action matching the cart control.
- Refined the header search, icon actions and navigation hover treatment.
- Rebuilt product cards with cleaner photography surfaces, clearer product metadata, calmer typography and a quick-add action.
- Refined category shortcuts and the gift editorial banner.
- Added bilingual comments to the new components and design decisions.

## Why the earlier image update was not visible
Product pages and home product cards read `Product.image` from PostgreSQL via `server/queries/products.js`. Editing `data/images.js` alone updates seeds and static section content, but it does not modify image URLs already stored in Neon. This release adds `npm run db:sync-portfolio-images` as a guarded, dry-run-first command.

## Syncing the two portfolio product images
1. Set `DEMO_MODE=true` in the local `.env.local` for the portfolio database. The command refuses to run in production.
2. Run `npm run db:sync-portfolio-images` to preview the two product image URL changes.
3. Review the output. Run `npm run db:sync-portfolio-images -- --apply` to update only `citrus-veil` and `heritage-automatic` image fields.
4. The command does not modify prices, stock, product descriptions or order records.

The new URLs point to images.pexels.com, already allowed in `next.config.mjs`. The gift and journal images come from the centralized image registry and are not stored in the product database.

## Files changed
- `components/Header.jsx`
- `components/cart/CartLink.jsx`
- `components/header/SearchBox.jsx`
- `components/ProductCard.jsx`
- `components/cart/QuickAddButton.jsx` (new)
- `components/home/QuickLinks.jsx`
- `components/home/ProductTabs.jsx`
- `components/home/GiftBanner.jsx`
- `scripts/sync-portfolio-visual-assets.mjs` (new)
- `tests/visual-design.test.mjs` (new)
- `package.json`

## Explicitly preserved
- `components/home/Hero.jsx`
- `public/animations/hero-watch.svg`

No Prisma schema or migrations changed.
