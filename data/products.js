// AR: كتالوج Portfolio بأسعار تجزئة توضيحية بالدولار، وليست عروض أسعار تجارية مؤكدة. راجع التكلفة والهامش قبل البيع الحقيقي.
// EN: Portfolio catalog with illustrative USD retail prices, not verified commercial quotes. Confirm costs and margins before real sales.
// AR: خصائص كل نوع داخل attributes. EN: Kind-specific specifications live in attributes.
import { images } from "./images.js";

const perfume = (size, family, top, heart, base) => ({ size, family, notes: { top, heart, base } });
const watch = (caseMm, strap, movement, waterResistance) => ({ caseMm, strap, movement, waterResistance });

export const products = [
  { id: 1, slug: "oud-sunset", image: images.products["oud-sunset"], name: "Oud Sunset", brand: "Nabda", kind: "PERFUME", price: 89.00, stock: 12, tag: "NEW",
    createdAt: "2026-11-08", description: "Warm oud with a touch of rose and amber, wearing close to the skin.",
    attributes: perfume("100 ml", "Woody Oriental", ["Bergamot"], ["Rose"], ["Oud", "Amber"]) },
  { id: 2, slug: "amber-cedar", image: images.products["amber-cedar"], name: "Amber & Cedar", brand: "Nabda", kind: "PERFUME", price: 79.00, stock: 8, tag: null,
    createdAt: "2026-10-12", description: "Dry cedar over soft amber, for those who prefer a quiet, close-wearing scent.",
    attributes: perfume("100 ml", "Woody", ["Pink pepper"], ["Cedar"], ["Amber", "Vanilla"]) },
  { id: 3, slug: "white-musk", image: images.products["white-musk"], name: "White Musk", brand: "Nabda", kind: "PERFUME", price: 39.00, stock: 20, tag: "NEW",
    createdAt: "2026-11-15", description: "A clean, light musk made for everyday wear and close conversation.",
    attributes: perfume("50 ml", "Musky", ["Lemon"], ["Lily"], ["White musk"]) },
  { id: 4, slug: "night-jasmine", image: images.products["night-jasmine"], name: "Night Jasmine", brand: "Nabda", kind: "PERFUME", price: 165.00, stock: 5, tag: null,
    createdAt: "2026-09-20", description: "A night-blooming floral with jasmine at its heart and a soft woody finish.",
    attributes: perfume("50 ml", "Floral", ["Neroli"], ["Jasmine"], ["Sandalwood"]) },
  { id: 5, slug: "cedar-studio", image: images.products["cedar-studio"], name: "Cedar Studio", brand: "Nabda", kind: "PERFUME", price: 195.00, stock: 9, tag: "NEW",
    createdAt: "2026-11-22", description: "A dry, textured cedar scent with a warm skin-like finish.",
    attributes: perfume("75 ml", "Woody", ["Cardamom"], ["Cedar"], ["Vetiver", "Soft amber"]) },
  { id: 6, slug: "citrus-veil", image: images.products["citrus-veil"], name: "Citrus Veil", brand: "Nabda", kind: "PERFUME", price: 125.00, stock: 16, tag: "NEW",
    createdAt: "2026-11-20", description: "Bright citrus and delicate green notes settle into a clean, transparent musk.",
    attributes: perfume("50 ml", "Fresh", ["Bergamot", "Lemon"], ["Neroli"], ["White musk"]) },
  { id: 7, slug: "monolith-38", image: images.products["monolith-38"], name: "Monolith Blue 38", brand: "Nabda", kind: "WATCH", price: 420.00, stock: 6, tag: "NEW",
    createdAt: "2026-11-18", description: "A refined 38 mm automatic watch with a deep navy-blue dial, polished stainless-steel case and a warm brown leather strap.",
    attributes: watch(38, "Brown leather", "Automatic", "50 m") },
  { id: 8, slug: "solstice-field", image: images.products["solstice-field"], name: "Solstice Field", brand: "Nabda", kind: "WATCH", price: 520.00, stock: 3, tag: "LIMITED",
    createdAt: "2026-10-02", description: "A field-inspired everyday watch with a light dial, polished case and a brown leather strap.",
    attributes: watch(40, "Brown leather", "Quartz", "100 m") },
  { id: 9, slug: "horizon-auto", image: images.products["horizon-auto"], name: "Horizon Automatic", brand: "Nabda", kind: "WATCH", price: 390.00, stock: 2, tag: null,
    createdAt: "2026-09-05", description: "A steel automatic watch with a precise, balanced case and a considered everyday profile.",
    attributes: watch(41, "Steel bracelet", "Automatic", "100 m") },
  { id: 10, slug: "classic-dial", image: images.products["classic-dial"], name: "Classic Dial", brand: "Nabda", kind: "WATCH", price: 550.00, stock: 4, tag: null,
    createdAt: "2026-08-14", description: "A simple white dial, slim markers and a black leather strap built around timeless proportions.",
    attributes: watch(36, "Black leather", "Quartz", "30 m") },
  { id: 11, slug: "tide-chronograph", image: images.products["tide-chronograph"], name: "Tide Chronograph", brand: "Nabda", kind: "WATCH", price: 229.00, stock: 7, tag: null,
    createdAt: "2026-10-28", description: "A steel chronograph with high-contrast sub-dials and a brushed metal bracelet.",
    attributes: watch(42, "Steel bracelet", "Quartz", "100 m") },
  { id: 12, slug: "heritage-automatic", image: images.products["heritage-automatic"], name: "Heritage Automatic", brand: "Nabda", kind: "WATCH", price: 740.00, stock: 5, tag: "LIMITED",
    createdAt: "2026-11-19", description: "A round automatic timepiece with a champagne-toned dial, polished steel case and warm brown leather strap.",
    attributes: watch(40, "Brown leather", "Automatic", "50 m") },
  // New demo catalog entries: these fill the two remaining collection slots without reusing existing products.
  { id: 13, slug: "saffron-dusk", image: images.products["saffron-dusk"], name: "Saffron Dusk", brand: "Nabda", kind: "PERFUME", price: 145.00, stock: 11, tag: "NEW",
    createdAt: "2026-11-10", description: "A warm amber fragrance with saffron spice and a smooth, softly sweet finish.",
    attributes: perfume("75 ml", "Amber Spicy", ["Saffron", "Bergamot"], ["Rose", "Warm spices"], ["Amber", "Vanilla"]) },
  { id: 14, slug: "meridian-steel", image: images.products["meridian-steel"], name: "Meridian Steel", brand: "Nabda", kind: "WATCH", price: 465.00, stock: 10, tag: "NEW",
    createdAt: "2026-11-10", description: "A clean stainless-steel timepiece with a dark dial and balanced everyday proportions.",
    attributes: watch(40, "Steel bracelet", "Quartz", "50 m") },
  { id: 15, slug: "velvet-saffron", image: images.products["velvet-saffron"], name: "Velvet Saffron", brand: "Nabda", kind: "PERFUME", price: 135.00, stock: 4, tag: null,
    createdAt: "2026-11-13", description: "A softly opulent blend of saffron, rose and suede over a warm amber base.",
    attributes: perfume("75 ml", "Amber Floral", ["Saffron", "Pink pepper"], ["Rose", "Suede"], ["Amber", "Tonka"]) },
  { id: 16, slug: "meridian-automatic", image: images.products["meridian-automatic"], name: "Meridian Automatic", brand: "Nabda", kind: "WATCH", price: 685.00, stock: 9, tag: "NEW",
    createdAt: "2026-11-12", description: "A refined automatic timepiece with a deep forest dial, polished steel case and leather strap.",
    attributes: watch(40, "Brown leather", "Automatic", "50 m") },
];