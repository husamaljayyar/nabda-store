// AR: مصدر مركزي لكل الصور. معظم الصور محلية WebP داخل public/images؛ الصور المختارة من Pexels
//     تبقى مؤقتاً على images.pexels.com (مضيف مسموح به في next.config.mjs) حتى تُنزّل محلياً.
//     لا نغيّر صور/حركة Hero المتحركة هنا؛ ملفات SVG الحركية موجودة في public/animations.
// EN: Central image registry. Most assets are local WebP files; selected Pexels assets remain remote
//     on the allowlisted images.pexels.com host until downloaded locally. Animated Hero SVGs are separate.
export const images = {
  products: {
    "oud-sunset": "/images/products/nabda-oud-sunset.webp",
    "amber-cedar": "/images/products/nabda-amber-cedar.webp",
    "white-musk": "/images/products/nabda-white-musk.webp",
    "night-jasmine": "/images/products/nabda-night-jasmine.webp",
    "cedar-studio": "/images/products/nabda-cedar-studio.webp",
    // Clean, blank-label perfume still life with no fruit or third-party branding.
    "citrus-veil": "/images/products/nabda-citrus-veil.webp",
    "monolith-38": "/images/products/monolith-38.webp",
    "solstice-field": "https://images.pexels.com/photos/29298231/pexels-photo-29298231.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "horizon-auto": "https://images.pexels.com/photos/20564458/pexels-photo-20564458.png?auto=compress&cs=tinysrgb&w=1200",
    "classic-dial": "/images/products/classic-dial.webp",
    "tide-chronograph": "/images/products/tide-chronograph.webp",
    // Distinct silver mesh watch photograph; avoids duplicating Horizon Automatic's old image.
    "heritage-automatic": "https://images.pexels.com/photos/25482574/pexels-photo-25482574.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  sections: {
    heroFragrances: "https://images.pexels.com/photos/8361545/pexels-photo-8361545.jpeg?auto=compress&cs=tinysrgb&w=1600",
    heroGifts: "/images/hero-gifts.webp",
    heroFragrancesTile: "/images/hero-fragrances-tile.webp",
    heroGiftsTile: "/images/hero-gifts-tile.webp",
    // Neutral beige gift flat-lay with no visible third-party brand.
    giftBanner: "https://images.pexels.com/photos/5485173/pexels-photo-5485173.jpeg?auto=compress&cs=tinysrgb&w=1600",
    watches: "/images/products/tide-chronograph.webp",
    fragranceFamilies: "/images/cat-perfume-families.webp",
    watchMovement: "/images/cat-watch-movement.webp",
    atelier: "/images/atelier.webp",
    journalWatch: "/images/products/classic-dial.webp",
    // Blank-label satin fragrance editorial; replaces a visibly branded bottle.
    journalFragrance: "https://images.pexels.com/photos/8553210/pexels-photo-8553210.jpeg?auto=compress&cs=tinysrgb&w=1200",
    // Generated fragrance-and-timepiece editorial image for The Nabda Pairing.
    nabdaPairing: "/images/sections/nabda-pairing.webp",
  },
  // Reused on the About page because it tells the same workshop story.
  about: "/images/atelier.webp",
};
