// AR: كتالوج Portfolio بأسعار تجزئة توضيحية بالدولار، وليست عروض أسعار تجارية مؤكدة. راجع التكلفة والهامش قبل البيع الحقيقي.
// EN: Portfolio catalog with illustrative USD retail prices, not verified commercial quotes. Confirm costs and margins before real sales.
// AR: خصائص كل نوع داخل attributes. EN: Kind-specific specifications live in attributes.
import { images } from "./images.js";

const perfume = (size, family, top, heart, base) => ({ size, family, notes: { top, heart, base } });
const watch = (caseMm, strap, movement, waterResistance) => ({ caseMm, strap, movement, waterResistance });

export const products = [
  { id: 1, slug: "oud-sunset", image: images.products["oud-sunset"], name: "Bergamot Rose Oud", brand: "Nabda", kind: "PERFUME", price: 89.00, stock: 12, tag: "NEW",
    createdAt: "2026-11-08", description: "Bright bergamot opens into a soft rose heart, settling into a warm trail of oud and amber.",
    attributes: perfume("100 ml", "Woody Oriental", ["Bergamot"], ["Rose"], ["Oud", "Amber"]) },
  { id: 2, slug: "amber-cedar", image: images.products["amber-cedar"], name: "Cedar Amber Vanilla", brand: "Nabda", kind: "PERFUME", price: 79.00, stock: 8, tag: null,
    createdAt: "2026-10-12", description: "Dry cedar and a spark of pink pepper are softened by amber and a gentle touch of vanilla.",
    attributes: perfume("100 ml", "Woody", ["Pink pepper"], ["Cedar"], ["Amber", "Vanilla"]) },
  { id: 3, slug: "white-musk", image: images.products["white-musk"], name: "White Musk & Lily", brand: "Nabda", kind: "PERFUME", price: 39.00, stock: 20, tag: "NEW",
    createdAt: "2026-11-15", description: "Fresh lemon and delicate lily lead to a clean white-musk finish made for close, everyday wear.",
    attributes: perfume("50 ml", "Musky", ["Lemon"], ["Lily"], ["White musk"]) },
  { id: 4, slug: "night-jasmine", image: images.products["night-jasmine"], name: "Jasmine & Sandalwood", brand: "Nabda", kind: "PERFUME", price: 165.00, stock: 5, tag: null,
    createdAt: "2026-09-20", description: "A luminous neroli opening gives way to rich jasmine, grounded by smooth sandalwood.",
    attributes: perfume("50 ml", "Floral", ["Neroli"], ["Jasmine"], ["Sandalwood"]) },
  { id: 5, slug: "cedar-studio", image: images.products["cedar-studio"], name: "Cardamom Cedar Vetiver", brand: "Nabda", kind: "PERFUME", price: 195.00, stock: 9, tag: "NEW",
    createdAt: "2026-11-22", description: "Cardamom brings lift to a textured cedar heart, while vetiver and soft amber add depth.",
    attributes: perfume("75 ml", "Woody", ["Cardamom"], ["Cedar"], ["Vetiver", "Soft amber"]) },
  { id: 6, slug: "citrus-veil", image: images.products["citrus-veil"], name: "Bergamot Neroli Musk", brand: "Nabda", kind: "PERFUME", price: 125.00, stock: 16, tag: "NEW",
    createdAt: "2026-11-20", description: "Bergamot and lemon bring a crisp first impression before neroli settles into sheer white musk.",
    attributes: perfume("50 ml", "Fresh", ["Bergamot", "Lemon"], ["Neroli"], ["White musk"]) },
  { id: 7, slug: "monolith-38", image: images.products["monolith-38"], name: "Navy Dial Automatic 38", brand: "Nabda", kind: "WATCH", price: 420.00, stock: 6, tag: "NEW",
    createdAt: "2026-11-18", description: "A 38 mm automatic with a deep navy dial, polished stainless-steel case and warm brown leather strap.",
    attributes: watch(38, "Brown leather", "Automatic", "50 m") },
  { id: 8, slug: "solstice-field", image: images.products["solstice-field"], name: "Light Dial Field Quartz 40", brand: "Nabda", kind: "WATCH", price: 520.00, stock: 3, tag: "LIMITED",
    createdAt: "2026-10-02", description: "A clean 40 mm field-inspired watch with a light dial, brown leather strap and 100 m water resistance.",
    attributes: watch(40, "Brown leather", "Quartz", "100 m") },
  { id: 9, slug: "horizon-auto", image: images.products["horizon-auto"], name: "Steel Bracelet Automatic 41", brand: "Nabda", kind: "WATCH", price: 390.00, stock: 2, tag: null,
    createdAt: "2026-09-05", description: "A 41 mm automatic with a steel bracelet and a balanced profile designed for everyday wear.",
    attributes: watch(41, "Steel bracelet", "Automatic", "100 m") },
  { id: 10, slug: "classic-dial", image: images.products["classic-dial"], name: "White Dial Leather Quartz 36", brand: "Nabda", kind: "WATCH", price: 550.00, stock: 4, tag: null,
    createdAt: "2026-08-14", description: "A restrained 36 mm watch pairing a clear white dial and slim markers with a warm brown leather strap.",
    attributes: watch(36, "Brown leather", "Quartz", "30 m") },
  { id: 11, slug: "tide-chronograph", image: images.products["tide-chronograph"], name: "Steel Chronograph 42", brand: "Nabda", kind: "WATCH", price: 229.00, stock: 7, tag: null,
    createdAt: "2026-10-28", description: "A 42 mm quartz chronograph with high-contrast sub-dials and a brushed steel bracelet.",
    attributes: watch(42, "Steel bracelet", "Quartz", "100 m") },
  { id: 12, slug: "heritage-automatic", image: images.products["heritage-automatic"], name: "Champagne Dial Automatic 40", brand: "Nabda", kind: "WATCH", price: 740.00, stock: 5, tag: "LIMITED",
    createdAt: "2026-11-19", description: "A 40 mm automatic with a champagne-toned dial, polished steel case and warm brown leather strap.",
    attributes: watch(40, "Brown leather", "Automatic", "50 m") },
  // New demo catalog entries: these fill the two remaining collection slots without reusing existing products.
  { id: 13, slug: "saffron-dusk", image: images.products["saffron-dusk"], name: "Saffron Rose Amber", brand: "Nabda", kind: "PERFUME", price: 145.00, stock: 11, tag: "NEW",
    createdAt: "2026-11-10", description: "Saffron and bergamot meet rose and warm spice over a smooth, amber-vanilla base.",
    attributes: perfume("75 ml", "Amber Spicy", ["Saffron", "Bergamot"], ["Rose", "Warm spices"], ["Amber", "Vanilla"]) },
  { id: 14, slug: "meridian-steel", image: images.products["meridian-steel"], name: "Dark Dial Steel Quartz 40", brand: "Nabda", kind: "WATCH", price: 465.00, stock: 10, tag: "NEW",
    createdAt: "2026-11-10", description: "A 40 mm steel watch with a dark dial, quartz movement and understated everyday proportions.",
    attributes: watch(40, "Steel bracelet", "Quartz", "50 m") },
  { id: 15, slug: "velvet-saffron", image: images.products["velvet-saffron"], name: "Saffron Suede Amber", brand: "Nabda", kind: "PERFUME", price: 135.00, stock: 4, tag: null,
    createdAt: "2026-11-13", description: "Saffron and pink pepper open over rose and suede, settling into a warm amber-tonka base.",
    attributes: perfume("75 ml", "Amber Floral", ["Saffron", "Pink pepper"], ["Rose", "Suede"], ["Amber", "Tonka"]) },
  { id: 16, slug: "meridian-automatic", image: images.products["meridian-automatic"], name: "Forest Green Automatic 40", brand: "Nabda", kind: "WATCH", price: 685.00, stock: 9, tag: "NEW",
    createdAt: "2026-11-12", description: "A 40 mm automatic with a deep forest-green dial, polished steel case and brown leather strap.",
    attributes: watch(40, "Brown leather", "Automatic", "50 m") },
];