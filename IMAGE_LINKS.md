# Nabda Store — image map (2026)

This file is the single download checklist for all photography used by the storefront. The image library combines free Pexels stock photographs with a small number of original generated still-life visuals made for Nabda's demo catalog. They are visual direction for this portfolio build; before a real store starts selling, replace every product photo with a photo of the exact item actually shipped.

## Download and optimize

1. Open the **Pexels page** for each image, inspect the full-resolution image and confirm it has no unrelated logo, readable brand, or unwanted label.
2. Download the photo and export a WebP copy to the exact local path in the table.
3. Suggested dimensions: product portraits `900 × 1200` (3:4); wide sections `1600 × 900` (16:9); journal images `1200 px` wide. Aim for <150 KB per product image and <250 KB per wide image when quality remains acceptable.
4. When local images are ready, change only the matching value inside `data/images.js` to its local path, e.g. `"/images/products/oud-sunset.webp"`. Components should not need edits.
5. Restart the dev server after changing `data/images.js`.

Pexels source pages include the download and license details: https://www.pexels.com/license/. Always re-check the terms before using photos for a client or commercial launch.

## Product cards — portrait 3:4

| Local file | Used for | Source page | Direct preview/download URL |
|---|---|---|---|
| `public/images/products/oud-sunset.webp` | Brown perfume bottle with warm botanical styling | Pexels photo 11441227 | https://images.pexels.com/photos/11441227/pexels-photo-11441227.jpeg?auto=compress&cs=tinysrgb&w=1200 |
| `public/images/products/amber-cedar.webp` | Clear bottle with wooden cap | [Pexels](https://www.pexels.com/photo/a-clear-glass-perfume-bottle-with-brown-lid-on-white-surface-4735929/) | https://images.pexels.com/photos/4735929/pexels-photo-4735929.jpeg?auto=compress&cs=tinysrgb&w=900 |
| `public/images/products/white-musk.webp` | Light fragrance with soft floral styling | [Pexels](https://www.pexels.com/photo/perfume-bottle-on-a-white-surface-surrounded-by-dried-flowers-7796498/) | https://images.pexels.com/photos/7796498/pexels-photo-7796498.jpeg?auto=compress&cs=tinysrgb&w=900 |
| `public/images/products/night-jasmine.webp` | Minimal perfume bottle on a pale pedestal | [Pexels](https://www.pexels.com/photo/a-perfume-bottle-over-a-white-box-7670683/) | https://images.pexels.com/photos/7670683/pexels-photo-7670683.jpeg?auto=compress&cs=tinysrgb&w=900 |
| `public/images/products/cedar-studio.webp` | Clear perfume bottle with a blank label in a neutral studio | Pexels photo 15574229 | https://images.pexels.com/photos/15574229/pexels-photo-15574229.jpeg?auto=compress&cs=tinysrgb&w=1200 |
| `public/images/products/citrus-veil.webp` | Blank-label clear perfume bottle with lime, citrus peel and soft stone styling | Original Nabda demo visual (generated, no third-party branding) | Local WebP asset |
| `public/images/products/monolith-38.webp` | Close, prominent portrait watch with a cream dial, warm metal case and brown leather strap against warm wood | [Pexels — Max Avans](https://www.pexels.com/photo/round-gold-analog-watch-with-brown-leather-strap-5058216/) | https://images.pexels.com/photos/5058216/pexels-photo-5058216.jpeg?auto=compress&cs=tinysrgb&w=1200 |
| `public/images/products/solstice-field.webp` | Upright field-style watch with a light dial and brown leather strap against a dark neutral background; the product card uses a focused crop | [Pexels — Amaan Mustafa](https://www.pexels.com/photo/an-analog-wristwatch-with-brown-leather-strap-6349111/) | https://images.pexels.com/photos/6349111/pexels-photo-6349111.jpeg?auto=compress&cs=tinysrgb&w=1200 |
| `public/images/products/horizon-auto.webp` | Steel automatic watch detail | [Pexels](https://www.pexels.com/photo/close-up-of-a-silver-wrist-watch-12835319/) | https://images.pexels.com/photos/12835319/pexels-photo-12835319.jpeg?auto=compress&cs=tinysrgb&w=900 |
| `public/images/products/classic-dial.webp` | Close-up classic analog wristwatch with a leather strap on a dark surface; selected to bring the watch face closer within the product card | [Pexels — Jonathan Borba](https://www.pexels.com/photo/close-up-photo-of-a-wristwatch-14525782/) | https://images.pexels.com/photos/14525782/pexels-photo-14525782.jpeg?auto=compress&cs=tinysrgb&w=1200 |
| `public/images/products/tide-chronograph.webp` | Steel chronograph with sub-dials | [Pexels](https://www.pexels.com/photo/silver-linked-bracelet-silver-and-black-round-chronograph-watch-190819/) | https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg?auto=compress&cs=tinysrgb&w=900 |
| `public/images/products/heritage-automatic.webp` | Automatic watch presented in a watch box | [Pexels](https://www.pexels.com/photo/close-up-photo-of-a-new-watch-inside-a-box-12835320/) | https://images.pexels.com/photos/12835320/pexels-photo-12835320.jpeg?auto=compress&cs=tinysrgb&w=900 |

## Section photography

| Local file | Section | Source page | Direct preview/download URL |
|---|---|---|---|
| `public/images/hero-fragrances.webp` | Collections page fragrance image (kept unchanged) | [Pexels](https://www.pexels.com/photo/elegant-perfume-bottles-on-minimalist-surface-33711975/) | https://images.pexels.com/photos/33711975/pexels-photo-33711975.jpeg?auto=compress&cs=tinysrgb&w=1600 |
| `public/images/hero-fragrances-tile.webp` | Homepage Hero fragrance tile; wide 3:2 amber perfume still life | [Pexels — Alesia Kozik](https://www.pexels.com/photo/clear-bottle-on-top-of-a-mirror-7796312/) | https://images.pexels.com/photos/7796312/pexels-photo-7796312.jpeg?auto=compress&cs=tinysrgb&w=1600 |
| `public/images/hero-gifts.webp` | Existing neutral gift photo reference (kept unchanged) | [Pexels](https://www.pexels.com/photo/presents-on-a-beige-background-5485173/) | https://images.pexels.com/photos/5485173/pexels-photo-5485173.jpeg?auto=compress&cs=tinysrgb&w=1600 |
| `public/images/hero-gifts-tile.webp` | Homepage Hero gifts tile; wide 3:2 olive-green gift with gold ribbon | [Pexels — Grzegorz Lewandowski](https://www.pexels.com/photo/elegant-gift-box-with-green-and-gold-ribbons-31496295/) | https://images.pexels.com/photos/31496295/pexels-photo-31496295.jpeg?auto=compress&cs=tinysrgb&w=1600 |
| `public/images/gift-banner.webp` | Gifts under $250 banner, perfume with wooden gift box | [Pexels](https://www.pexels.com/photo/wooden-box-and-perfume-bottle-4925718/) | https://images.pexels.com/photos/4925718/pexels-photo-4925718.jpeg?auto=compress&cs=tinysrgb&w=1600 |
| `public/images/cat-watches.webp` | Watch browsing / collection discovery | [Pexels](https://www.pexels.com/photo/a-group-of-watches-on-a-table-with-a-black-background-1697219/) | https://images.pexels.com/photos/1697219/pexels-photo-1697219.jpeg?auto=compress&cs=tinysrgb&w=1600 |
| `public/images/cat-perfume-families.webp` | Fragrance-family discovery | [Pexels](https://www.pexels.com/photo/close-up-shot-of-perfume-bottles-12402368/) | https://images.pexels.com/photos/12402368/pexels-photo-12402368.jpeg?auto=compress&cs=tinysrgb&w=1600 |
| `public/images/cat-watch-movement.webp` | Watch movement discovery | [Pexels](https://www.pexels.com/photo/mechanism-of-a-wristwatch-5895647/) | https://images.pexels.com/photos/5895647/pexels-photo-5895647.jpeg?auto=compress&cs=tinysrgb&w=1600 |
| `public/images/atelier.webp` | Craftsmanship / About | [Pexels](https://www.pexels.com/photo/a-person-fixing-a-watch-8327874/) | https://images.pexels.com/photos/8327874/pexels-photo-8327874.jpeg?auto=compress&cs=tinysrgb&w=1200 |
| `public/images/journal-watch.webp` | Journal: watch proportions | [Pexels](https://www.pexels.com/photo/a-wristwatch-with-leather-strap-11818546/) | https://images.pexels.com/photos/11818546/pexels-photo-11818546.jpeg?auto=compress&cs=tinysrgb&w=1200 |
| `public/images/journal-fragrance.webp` | Journal: fragrance notes | [Pexels](https://www.pexels.com/photo/minimalist-perfume-bottle-product-photography-30970926/) | https://images.pexels.com/photos/30970926/pexels-photo-30970926.jpeg?auto=compress&cs=tinysrgb&w=1200 |

## File map

All source URLs are in `data/images.js`. Local file names in this document are the final intended paths. `public/animations/*.svg` is separate and should remain SVG; do not convert those files to WebP.

## Production note

This catalog and its stock photographs are for a portfolio/demo storefront. A real merchant must use accurate photographs of the actual products, verify commercial rights, replace sample contact details and policies, and connect checkout, inventory and order processing before accepting real orders.

> **Featured watch image balancing (Nov 24, 2026):** Max Avans’ close portrait photograph (Pexels photo 5058216) is assigned to Monolith 38 because its cream dial and brown leather strap fill the frame more clearly. Amaan Mustafa’s upright field-style photograph (Pexels photo 6349111) is assigned to Solstice Field to avoid duplicating the same photograph across two products. Solstice Field uses a restrained product-specific crop in `ProductCard.jsx` so its watch reads more clearly at card size. Both sources are currently served from the already-allowed `images.pexels.com` host; the local WebP paths above remain the targets for the planned offline asset pass.


> **Hero layout update (Nov 24, 2026):** The two homepage tiles now use dedicated landscape photos to avoid reusing the original portrait fragrance image and the gift image whose subject sits near the top/bottom edges. The fragrance tile uses Alesia Kozik's warm amber bottle still life (Pexels photo 7796312); the gift tile uses Grzegorz Lewandowski's olive-and-gold wrapped gift (Pexels photo 31496295). Both Pexels pages mark the downloads as free. The original `heroFragrances` asset remains assigned to the Collections page. The Hero tiles retain `object-cover` and the existing `group-hover:scale-[1.035]` zoom; the caption now overlays a bottom gradient so the photo receives more of each card's area. The two new values are temporarily served from the already-allowed Pexels image host; the table above records the intended local WebP paths for a later offline-asset pass.





> **Classic Dial image update (Nov 25, 2026):** Only the Classic Dial source was changed from Pexels photo 8327557 (a distant display-stand composition) to Pexels photo 14525782 by Jonathan Borba (3648 × 5472, 2:3), a close-up analog watch photograph on a dark surface. All other image assignments and storefront styling remain as in the previous `watch-portrait-balanced` version.


## Visual refresh — December 15, 2026

The following four Pexels assets replace photos that showed unrelated product branding or repeated watch photography. They are referenced directly from `data/images.js`; `images.pexels.com` is already allowlisted in `next.config.mjs`.

| Asset | Intended use | Pexels source page | Direct image URL |
|---|---|---|---|
| `citrus-veil` | Blank-label perfume bottle on a sand-toned background | https://www.pexels.com/photo/close-up-shot-of-a-perfume-bottle-on-the-sand-8361544/ | https://images.pexels.com/photos/8361544/pexels-photo-8361544.jpeg?auto=compress&cs=tinysrgb&w=1200 |
| `heritage-automatic` | Silver mesh watch on a warm wooden background; distinct from Horizon Auto | https://www.pexels.com/photo/close-up-of-wristwatch-25482574/ | https://images.pexels.com/photos/25482574/pexels-photo-25482574.jpeg?auto=compress&cs=tinysrgb&w=1200 |
| `gift-banner` | Neutral beige gift boxes with ribbon | https://www.pexels.com/photo/presents-on-a-beige-background-5485173/ | https://images.pexels.com/photos/5485173/pexels-photo-5485173.jpeg?auto=compress&cs=tinysrgb&w=1600 |
| `journal-fragrance` | Editorial, neutral perfume-bottle handoff image | https://www.pexels.com/photo/a-close-up-shot-of-a-person-holding-a-bottle-of-perfume-6801188/ | https://images.pexels.com/photos/6801188/pexels-photo-6801188.jpeg?auto=compress&cs=tinysrgb&w=1200 |

Pexels pages label these downloads as free under the Pexels licence. They are portfolio photography, not evidence of the exact products sold. Replace them with merchant-owned photographs before a real commercial launch.

## Hero animation preservation

`components/home/Hero.jsx` and `public/animations/hero-watch.svg` are intentionally unchanged in this visual pass. The three animated watch hands, reduced-motion fallback, and Hero composition remain as delivered.


## Visual refresh — 15 December 2026

These image sources replace the unrelated branded/duplicate product photos in the portfolio demo. The application uses the direct image URLs from `data/images.js`; the two product-image references stored in PostgreSQL must be synced using `npm run db:sync-portfolio-images` (preview) and `npm run db:sync-portfolio-images -- --apply` (apply).

- Citrus Veil: https://www.pexels.com/photo/close-up-shot-of-a-perfume-bottle-on-the-sand-8361544/
  Direct image: https://images.pexels.com/photos/8361544/pexels-photo-8361544.jpeg?auto=compress&cs=tinysrgb&w=1200
- Heritage Automatic: https://www.pexels.com/photo/close-up-of-wristwatch-25482574/
  Direct image: https://images.pexels.com/photos/25482574/pexels-photo-25482574.jpeg?auto=compress&cs=tinysrgb&w=1200
- Gift banner: https://www.pexels.com/photo/presents-on-a-beige-background-5485173/
  Direct image: https://images.pexels.com/photos/5485173/pexels-photo-5485173.jpeg?auto=compress&cs=tinysrgb&w=1600
- Journal fragrance: https://www.pexels.com/photo/a-close-up-shot-of-a-person-holding-a-bottle-of-perfume-6801188/
  Direct image: https://images.pexels.com/photos/6801188/pexels-photo-6801188.jpeg?auto=compress&cs=tinysrgb&w=1200


## Featured products refresh — December 23, 2026

The **Citrus Veil** demo card now uses the local `public/images/products/citrus-veil.webp` still life (blank label, lime and citrus peel, neutral stone styling). **Heritage Automatic** now resolves to the brand-neutral silver mesh-band Pexels photo 25482574, credited to Márcio Carvalho and free under the Pexels licence. These are demo presentation images, not proof of the exact goods a merchant ships. Replace them with owned SKU photographs before accepting live orders.


> **Product image refresh (Dec 27, 2026):** Cedar Studio now uses Pexels photo 15574229, a clear unbranded perfume bottle in a neutral studio setting. Oud Sunset now uses Pexels photo 11441227, a warm brown bottle with botanical styling. Citrus Veil retains its local citrus bottle; the storefront adds a small Nabda product mark within its blank bottle label. These are portfolio presentation images, not verification of the exact stock item.


## Nabda fragrance bottle branding (December 27, 2026)

- **Cedar Studio:** Pexels photo 15574229 — a clear perfume bottle with an empty front label, used for the Nabda gold wordmark.
- **Citrus Veil:** Pexels photo 8361545 — a blank-label perfume bottle on warm sand, with no lemons or food styling.
- **Oud Sunset:** Pexels photo 11441227 — a brown glass bottle with a blank label and botanical styling.

The Nabda wordmark is positioned per source image rather than using one shared coordinate. The same presentation mark is used on homepage cards, shop cards and product detail images. Pexels photo pages identify these assets as free to use under the Pexels license.


## Fragrance card photography refresh — December 28, 2026

The two newer fragrance cards replace vector bottle artwork with distinct real product photographs. Both are portrait-oriented Pexels photographs with natural light and earthy brown/beige tones: one uses a darker reflective-glass scene and the other a brighter warm-beige scene. A restrained Nabda wordmark is positioned over the bottle area for the two demo products.

| Product | Source photo | Photographer | Notes |
|---|---|---|---|
| Saffron Dusk | https://www.pexels.com/photo/flask-with-blank-label-19262171/ | Volker Thimm | Brown glass bottle, blank label, warm reflections and window-shadow styling. |
| Velvet Saffron | https://www.pexels.com/photo/elegant-perfume-bottle-on-warm-background-33711974/ | Airam Dato-on | Glass perfume bottle, warm beige surface and soft natural shadows. |

Pexels marks both photos as free to use. They are portfolio presentation photographs, not proof of the exact physical product shipped; replace them with merchant-owned SKU photographs before a real store accepts orders.


## Fragrance card photography refresh — December 29, 2026

Two new portrait photographs replace the previous images for the cards that appear first in **Last few pieces** and second in **Find your next signature scent**. Their warm sand, amber and natural-shadow palette is intended to sit comfortably beside the existing fragrance collection, while keeping the two photographs distinct.

| Product | Pexels photo | Photographer | Visual direction |
|---|---|---|---|
| Velvet Saffron | https://www.pexels.com/photo/elegant-perfume-bottle-in-soft-morning-light-34077013/ | fewmiracles | Close-up glass bottle, deep brown shadows and warm beige highlights; portrait 9:16. |
| Saffron Dusk | https://www.pexels.com/photo/elegant-perfume-bottle-on-warm-sand-background-30455878/ | Pexels User | Bottle against sunlit warm sand with a restrained neutral palette; portrait 9:16. |

Both Pexels pages mark the images as free to use under the Pexels license. The Nabda wordmark is displayed as a larger, restrained label treatment on each bottle. These remain portfolio/demo photographs rather than proof of the exact physical product shipped.
