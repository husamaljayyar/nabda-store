// AR: مصدر مركزي لكل الصور. الصور المحلية تستخدم WebP أو AVIF داخل public/images؛
//     الصور المختارة من Pexels تبقى مؤقتاً على images.pexels.com (مضيف مسموح به في next.config.mjs).
//     صورة Hero الشفافة وطبقة عقاربها موجودتان في components/home/HeroWatch.jsx.
// EN: Central image registry. Local assets use WebP or AVIF; selected Pexels assets remain remote
//     on the allowlisted images.pexels.com host until downloaded locally. The Hero watch is a transparent local photo.
export const images = {
  products: {
    "oud-sunset": "/images/products/nabda-oud-sunset.avif",
    "amber-cedar": "/images/products/nabda-amber-cedar.avif",
    "white-musk": "/images/products/nabda-white-musk.avif",
    "night-jasmine": "/images/products/Jasmine & Sandalwood.webp",
    "cedar-studio": "/images/products/nabda-cedar-studio.avif",
    "citrus-veil": "/images/products/nabda-citrus-veil.avif",
    "monolith-38": "/images/products/monolith-blue-38.webp",
    "solstice-field": "/images/products/solstice-field.webp",
    "horizon-auto": "/images/products/horizon-auto.webp",
    "classic-dial": "/images/products/classic-dial.avif",
    "tide-chronograph": "/images/products/tide-chronograph.avif",
    // Distinct silver mesh watch photograph; avoids duplicating Horizon Automatic's old image.
    "heritage-automatic": "/images/products/heritage-automatic.webp",
    // Saffron Rose Amber uses the supplied Nabda-branded photo; Velvet Saffron retains its original source.
    "saffron-dusk": "/images/products/Saffron Rose Amber.webp",
    "velvet-saffron": "/images/products/nabda-velvet-saffron.webp",
    "meridian-automatic": "/images/products/nabda-meridian-automatic.avif",
    "meridian-steel": "/images/products/nabda-meridian-steel.avif",
  },
  sections: {
    heroFragrances: "https://images.pexels.com/photos/8361545/pexels-photo-8361545.jpeg?auto=compress&cs=tinysrgb&w=1600",
    heroGifts: "/images/hero-gifts.webp",
    heroFragrancesTile: "/images/hero-fragrances-tile.webp",
    heroGiftsTile: "/images/hero-gifts-tile.webp",
    // Neutral beige gift flat-lay with no visible third-party brand.
    giftBanner: "https://images.pexels.com/photos/5485173/pexels-photo-5485173.jpeg?auto=compress&cs=tinysrgb&w=1600",
    watches: "/images/products/tide-chronograph.avif",
    fragranceFamilies: "/images/cat-perfume-families.webp",
    watchMovement: "/images/cat-watch-movement.webp",
    atelier: "/images/atelier.webp",
    journalWatch: "/images/products/classic-dial.avif",
    // Use the new, matched Amber & Cedar source in the fragrance journal thumbnail.
    journalFragrance: "/images/products/nabda-amber-cedar.avif",
    // The supplied archive has portrait fragrance photos, not a watch-and-fragrance pairing image.
    nabdaPairing: "/images/sections/nabda-pairing-final.webp",
  },
  // Reused on the About page because it tells the same workshop story.
  about: "/images/atelier.webp",
};
