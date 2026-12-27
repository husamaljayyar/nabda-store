// AR: كل نصوص ومحتوى الموقع في مكان واحد. عدّل هنا ولا تلمس المكوّنات.
//     الروابط إما href عادي، أو params وهي فلاتر المتجر (kind, tag, family, movement, min, max) ويحوّلها linkHref إلى رابط.
//     الصور في public/images، واستبدالها بصور حقيقية يتم بتغيير المسار فقط.
//     سياسات الشحن والضمان أدناه نصوص تجريبية للعرض.
// EN: All site copy in one place. Edit here, never the components.
//     A link is either a plain href or params (shop filters: kind, tag, family, movement, min, max) turned into a URL by linkHref.
//     Image URLs are centralized in data/images.js; after downloading, replace each URL there with a local public/images path.
//     The shipping and warranty policies below are sample copy for the demo.

import { images } from "./images.js";

// AR: قواعد الشحن بالدولار. تُستخدم في السلة والطلب وشريط الشحن المجاني. EN: Shipping rules in USD, used by the cart, checkout and the free-shipping bar.
export const shipping = { freeOver: 250, flat: 12 };

// AR: بيانات التواصل. اترك whatsapp فارغاً حتى يكون لديك رقم (أرقام فقط مع رمز الدولة، بلا + ولا مسافات). فارغاً يرسل المحادثة إلى صفحة التواصل.
// EN: Contact details. Leave whatsapp empty until you have a number (digits only with country code, no + or spaces). Empty sends the chat to the contact page.
export const contact = { email: "hello@nabda.example", whatsapp: "", hours: "Daily, 9am to 9pm" };

export const announcement = "Complimentary shipping on orders over $250 · Autumn / Winter 2026 collection";

// AR: القائمة الرئيسية. العنصر الذي فيه menu يفتح قائمة كبيرة تحته (المنتجات المميزة بالـ slug).
// EN: Main navigation. An item with a menu opens a large panel under it (featured products by slug).
export const nav = [
  { label: "Shop all", href: "/shop" },
  { label: "New in", params: { tag: "NEW" } },
  {
    label: "Watches", params: { kind: "WATCH" },
    menu: {
      groups: [
        { title: "Movement", links: [
          { label: "Automatic", params: { kind: "WATCH", movement: "Automatic" } },
          { label: "Quartz", params: { kind: "WATCH", movement: "Quartz" } },
        ] },
        { title: "Browse watches", links: [
          { label: "All watches", params: { kind: "WATCH" } },
          { label: "Limited edition", params: { kind: "WATCH", tag: "LIMITED" } },
          { label: "Under $500", params: { kind: "WATCH", max: 500 } },
        ] },
      ],
      featured: ["monolith-38", "horizon-auto"],
    },
  },
  {
    label: "Fragrances", params: { kind: "PERFUME" },
    menu: {
      groups: [
        { title: "Scent family", links: [
          { label: "Woody", params: { kind: "PERFUME", family: "Woody" } },
          { label: "Woody Oriental", params: { kind: "PERFUME", family: "Woody Oriental" } },
          { label: "Floral", params: { kind: "PERFUME", family: "Floral" } },
          { label: "Musky", params: { kind: "PERFUME", family: "Musky" } },
          { label: "Fresh", params: { kind: "PERFUME", family: "Fresh" } },
        ] },
        { title: "Browse fragrances", links: [
          { label: "All fragrances", params: { kind: "PERFUME" } },
          { label: "New compositions", params: { kind: "PERFUME", tag: "NEW" } },
          { label: "Under $150", params: { kind: "PERFUME", max: 150 } },
        ] },
      ],
      featured: ["oud-sunset", "white-musk"],
    },
  },
  {
    label: "Gifts", params: { max: 250 },
    menu: {
      groups: [
        { title: "By budget", links: [
          { label: "Under $150", params: { max: 150 } },
          { label: "Under $250", params: { max: 250 } },
        ] },
        { title: "A thoughtful gift", links: [
          { label: "Fragrances", params: { kind: "PERFUME" } },
          { label: "New in", params: { tag: "NEW" } },
          { label: "All products", href: "/shop" },
      { label: "Collections", href: "/collections" },
        ] },
      ],
      featured: ["cedar-studio", "citrus-veil"],
    },
  },
  { label: "Collections", href: "/collections" },
  { label: "Journal", href: "/journal" },
  { label: "Our story", href: "/about" },
];

export const hero = {
  label: "Autumn / Winter 2026",
  title: "Worn where the pulse is.",
  text: "Small-run watches and fragrances, designed for the wrist and the pulse points.",
  primary: { label: "Shop watches", params: { kind: "WATCH" } },
  secondary: { label: "Shop fragrances", params: { kind: "PERFUME" } },
  featuredSlug: "monolith-38",
  tiles: [
    {
      title: "Fragrances",
      eyebrow: "THE FRAGRANCE EDIT",
      description: "Discover a scent for every kind of day.",
      action: "Explore fragrances",
      note: "Small-batch compositions",
      params: { kind: "PERFUME" },
      image: images.sections.heroFragrancesTile,
      imagePosition: "50% 50%",
    },
    {
      title: "Gifts under $250",
      eyebrow: "THE GIFT EDIT",
      description: "Thoughtful finds, beautifully wrapped.",
      action: "Browse gifts",
      note: "Everything at or below $250",
      params: { max: 250 },
      image: images.sections.heroGiftsTile,
      imagePosition: "50% 48%",
    },
  ],
};

// AR: شريط الاختصارات تحت الهيرو. الأعداد تُحسب من المنتجات نفسها فلا تُكتب يدوياً.
// EN: The quick-link strip under the hero. Counts are computed from the products, never typed by hand.
export const quickLinks = [
  { label: "Watches", params: { kind: "WATCH" }, image: images.products["monolith-38"] },
  { label: "Fragrances", params: { kind: "PERFUME" }, image: images.products["oud-sunset"] },
  { label: "New in", params: { tag: "NEW" }, image: images.products["white-musk"] },
  { label: "Under $250", params: { max: 250 }, image: images.products["amber-cedar"] },
  { label: "Limited edition", params: { tag: "LIMITED" }, image: images.products["solstice-field"] },
];

export const productTabs = {
  title: "Featured products",
  tabs: [
    { id: "new", label: "New in", params: { sort: "new" }, cta: "Shop newest first", href: { params: { sort: "new" } } },
    { id: "watches", label: "Watches", params: { kind: "WATCH" }, cta: "Shop all watches", href: { params: { kind: "WATCH" } } },
    { id: "fragrances", label: "Fragrances", params: { kind: "PERFUME" }, cta: "Shop all fragrances", href: { params: { kind: "PERFUME" } } },
  ],
};

export const giftBanner = {
  title: "Gifts under $250",
  text: "Browse everything at or below $250.",
  cta: { label: "Shop gifts", params: { max: 250 } },
  image: images.sections.giftBanner,
};

export const lowStock = {
  title: "Last few pieces",
  text: "Small runs, sold out. These pieces have five or fewer left.",
  cta: { label: "See all products", href: "/shop" },
};

// AR: لوحتان للتصفح بخاصية. الخيارات تُقرأ من المنتجات الموجودة (getFacet).
// EN: Two panels for browsing by attribute. The options are read from the products that exist (getFacet).
export const shopBy = [
  { title: "Find a fragrance by family", text: "Explore woody, floral and fresh scent families to find a fragrance that feels like yours.", kind: "PERFUME", facet: "family", image: images.sections.fragranceFamilies },
  { title: "Find a watch by movement", text: "Compare automatic and quartz movements, then choose the watch that suits how you wear it.", kind: "WATCH", facet: "movement", image: images.sections.watchMovement },
];

export const idea = {
  title: "Worn where the pulse is.",
  text: "A watch sits on the wrist. A fragrance opens on warm skin. Nabda designs both for the same few places on the body.",
  points: [
    { title: "Wrist", text: "Watch cases from 36 to 42 mm, sized to sit flat where the pulse is easiest to feel." },
    { title: "Neck", text: "Fragrance opens fastest on warm skin, so every composition is built to unfold in stages." },
    { title: "Behind the ear", text: "A sheltered spot where a single spray is enough, which is why our bottles are small." },
  ],
};

export const atelier = {
  title: "Small runs, checked by hand.",
  image: images.sections.atelier,
  imageAlt: "Close-up of hands repairing a wristwatch with precision tools",
  points: [
    { title: "Materials", text: "Stainless steel, vegetable-tanned leather and carefully sourced aromatic oils." },
    { title: "Making", text: "Watches are assembled and fragrances blended in small batches, then inspected by hand." },
    { title: "Care", text: "A two-year warranty on every watch, with clear care guidance for each piece." },
  ],
};

export const trust = [
  { icon: "truck", title: "Free shipping", text: "On orders over $250" },
  { icon: "returns", title: "30-day returns", text: "Free and simple" },
  { icon: "lock", title: "Secure payment", text: "Fully encrypted checkout" },
  { icon: "chat", title: "Concierge", text: "Daily, 9am to 9pm" },
];

export const newsletter = {
  title: "One email a season",
  text: "New collections first, and nothing else. Unsubscribe whenever you like.",
  placeholder: "Your email address",
  button: "Subscribe",
  success: "Thank you. We'll be in touch next season.",
};

export const footer = {
  about: "Nabda makes watches and fragrances meant to be worn where the pulse is.",
  columns: [
    { title: "Shop", links: [
      { label: "All products", href: "/shop" },
      { label: "Collections", href: "/collections" },
      { label: "New in", params: { tag: "NEW" } },
      { label: "Watches", params: { kind: "WATCH" } },
      { label: "Fragrances", params: { kind: "PERFUME" } },
      { label: "Under $250", params: { max: 250 } },
    ] },
    { title: "Help", links: [
      { label: "Shipping & returns", href: "/help/shipping-returns" },
      { label: "Product care", href: "/help/product-care" },
      { label: "FAQ", href: "/help/faq" },
      { label: "Contact", href: "/contact" },
    ] },
    { title: "Nabda", links: [
      { label: "About Nabda", href: "/about" },
      { label: "The idea", href: "/about" },
      { label: "How it's made", href: "/about#making" },
      { label: "Collections", href: "/collections" },
  { label: "Journal", href: "/journal" },
      { label: "My account", href: "/account" },
    ] },
  ],
  legal: [{ label: "Privacy", href: "/help/privacy" }, { label: "Terms", href: "/help/terms" }],
};
