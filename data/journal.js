import { images } from "@/data/images";

export const articles = [
  {
    slug: "finding-your-case-size",
    category: "Watch notes",
    title: "Finding your case size",
    excerpt: "Diameter matters, but balance matters more. A practical guide to the proportions that make a watch feel right.",
    readingTime: "4 min read",
    publishedAt: "November 2026",
    image: images.sections.journalWatch,
    imageAlt: "Close detail of a wristwatch strap and case",
    paragraphs: [
      { heading: "Start with proportion", text: "A watch should feel like part of your everyday kit, not the first thing people notice. Case diameter is a useful starting point, but lug-to-lug length and case thickness affect the way a watch sits just as much." },
      { heading: "Think about the day ahead", text: "A slim dress watch tends to slide easily under a cuff, while a field-inspired case can feel more at home with a heavier jacket or rolled sleeves. Neither is more correct; the best choice is the one you will enjoy wearing." },
      { heading: "Try it in ordinary light", text: "Look at the watch from arm's length as well as close up. A dial that reads clearly in a quiet room should still be easy to read outside. When buying online, check the listed measurements rather than relying on the photography alone." },
    ],
    cta: { label: "Explore watches", href: "/shop?kind=WATCH" },
  },
  {
    slug: "how-a-fragrance-unfolds",
    category: "Fragrance notes",
    title: "How a fragrance unfolds",
    excerpt: "Top, heart and base notes describe a scent's changing character—not three separate perfumes.",
    readingTime: "3 min read",
    publishedAt: "November 2026",
    image: images.sections.journalFragrance,
    imageAlt: "Nabda amber fragrance bottle with a dark label and gold wordmark in warm studio light",
    paragraphs: [
      { heading: "The first impression", text: "Top notes are usually the first details you notice. Citrus, aromatic herbs and bright spices can bring a fragrance into focus quickly, then soften as the composition warms on skin." },
      { heading: "The heart of the composition", text: "Heart notes emerge as the opening settles. Florals, spices and green notes can add shape and texture, connecting the brightness of the opening to the deeper materials beneath it." },
      { heading: "Give it time", text: "Base notes such as woods, resins, amber and musk often last longest. If you are testing a fragrance, let it develop for a while and avoid judging it only from the first spray. Skin, weather and application all affect how it wears." },
    ],
    cta: { label: "Explore fragrances", href: "/shop?kind=PERFUME" },
  },
  {
    slug: "care-for-the-pieces-you-wear",
    category: "Care guide",
    title: "Care for the pieces you wear",
    excerpt: "A few quiet habits can help a watch and a fragrance stay at their best for longer.",
    readingTime: "4 min read",
    publishedAt: "November 2026",
    image: images.sections.atelier,
    imageAlt: "A watchmaker carefully working on a mechanical watch",
    paragraphs: [
      { heading: "For your watch", text: "Wipe the case and bracelet with a clean, soft cloth after wear. Keep leather straps away from prolonged moisture and allow them to dry naturally. Water resistance is a rating, not a promise that a watch is safe in every wet environment; follow the specification for your exact model." },
      { heading: "For your fragrance", text: "Keep bottles away from direct sunlight, strong heat and frequent temperature changes. A cool, dry shelf or drawer is usually better than a sunny windowsill or a bathroom cabinet." },
      { heading: "Keep the details", text: "Save the product information and care guidance that comes with each piece. Knowing a watch's movement and water-resistance rating, or a fragrance's concentration and size, makes everyday care much easier." },
    ],
    cta: { label: "Read product care", href: "/help/product-care" },
  },
];
