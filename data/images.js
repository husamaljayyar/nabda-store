// AR: مصدر مركزي لكل الصور. الصور المحلية تستخدم WebP أو AVIF داخل public/images؛
//     الصور المختارة من Pexels تبقى مؤقتاً على images.pexels.com (مضيف مسموح به في next.config.mjs).
//     لا نغيّر صور/حركة Hero المتحركة هنا؛ ملفات SVG الحركية موجودة في public/animations.
// EN: Central image registry. Local assets use WebP or AVIF; selected Pexels assets remain remote
//     on the allowlisted images.pexels.com host until downloaded locally. Animated Hero SVGs are separate.
export const images = {
  products: {
    "oud-sunset": "/images/products/nabda-oud-sunset.avif",
    "amber-cedar": "/images/products/nabda-amber-cedar.avif",
    "white-musk": "/images/products/nabda-white-musk.avif",
    "night-jasmine": "/images/products/nabda-night-jasmine.avif",
    "cedar-studio": "/images/products/nabda-cedar-studio.avif",
    "citrus-veil": "/images/products/nabda-citrus-veil.avif",
    "monolith-38": "/images/products/monolith-38.webp",
    "solstice-field": "https://images.pexels.com/photos/29298231/pexels-photo-29298231.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "horizon-auto": "https://images.pexels.com/photos/20564458/pexels-photo-20564458.png?auto=compress&cs=tinysrgb&w=1200",
    "classic-dial": "/images/products/classic-dial.webp",
    "tide-chronograph": "/images/products/tide-chronograph.webp",
    // Distinct silver mesh watch photograph; avoids duplicating Horizon Automatic's old image.
    "heritage-automatic": "https://images.pexels.com/photos/25482574/pexels-photo-25482574.jpeg?auto=compress&cs=tinysrgb&w=1200",
    // Real Pexels still-life photography; product cards add the Nabda name to the bottle label.
    "saffron-dusk": "https://images.pexels.com/photos/30455878/pexels-photo-30455878.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "velvet-saffron": "https://images.pexels.com/photos/34077013/pexels-photo-34077013.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "meridian-automatic": "/images/products/nabda-meridian-automatic.svg",
    "meridian-steel": "https://images.pexels.com/photos/38946976/pexels-photo-38946976.jpeg?auto=compress&cs=tinysrgb&w=1200",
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
    // Use the new, matched Amber & Cedar source in the fragrance journal thumbnail.
    journalFragrance: "/images/products/nabda-amber-cedar.avif",
    // The supplied archive has portrait fragrance photos, not a watch-and-fragrance pairing image.
    nabdaPairing: "/images/sections/nabda-pairing.webp",
  },
  // Reused on the About page because it tells the same workshop story.
  about: "/images/atelier.webp",
};
