// AR: مصدر مركزي لكل الصور. معظم الصور محلية WebP داخل public/images؛ الصور المختارة من Pexels
//     تبقى مؤقتاً على images.pexels.com (مضيف مسموح به في next.config.mjs) حتى تُنزّل محلياً.
//     لا نغيّر صور/حركة Hero المتحركة هنا؛ ملفات SVG الحركية موجودة في public/animations.
// EN: Central image registry. Most assets are local WebP files; selected Pexels assets remain remote
//     on the allowlisted images.pexels.com host until downloaded locally. Animated Hero SVGs are separate.
export const images = {
  products: {
    "oud-sunset": "/images/products/oud-sunset.webp",
    "amber-cedar": "/images/products/amber-cedar.webp",
    "white-musk": "/images/products/white-musk.webp",
    "night-jasmine": "/images/products/night-jasmine.webp",
    "cedar-studio": "/images/products/cedar-studio.webp",
    // Blank-label perfume still life; avoids the unrelated third-party brand visible in the old photo.
    "citrus-veil": "https://images.pexels.com/photos/8361544/pexels-photo-8361544.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "monolith-38": "/images/products/monolith-38.webp",
    "solstice-field": "/images/products/solstice-field.webp",
    "horizon-auto": "/images/products/horizon-auto.webp",
    "classic-dial": "/images/products/classic-dial.webp",
    "tide-chronograph": "/images/products/tide-chronograph.webp",
    // Distinct silver mesh watch photograph; avoids duplicating Horizon Automatic's old image.
    "heritage-automatic": "https://images.pexels.com/photos/25482574/pexels-photo-25482574.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  sections: {
    heroFragrances: "/images/hero-fragrances.webp",
    heroGifts: "/images/hero-gifts.webp",
    heroFragrancesTile: "/images/hero-fragrances-tile.webp",
    heroGiftsTile: "/images/hero-gifts-tile.webp",
    // Neutral beige gift flat-lay with no visible third-party brand.
    giftBanner: "https://images.pexels.com/photos/5485173/pexels-photo-5485173.jpeg?auto=compress&cs=tinysrgb&w=1600",
    watches: "/images/cat-watches.webp",
    fragranceFamilies: "/images/cat-perfume-families.webp",
    watchMovement: "/images/cat-watch-movement.webp",
    atelier: "/images/atelier.webp",
    journalWatch: "/images/journal-watch.webp",
    // Editorial fragrance image with a plain bottle and neutral background.
    journalFragrance: "https://images.pexels.com/photos/6801188/pexels-photo-6801188.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  // Reused on the About page because it tells the same workshop story.
  about: "/images/atelier.webp",
};
