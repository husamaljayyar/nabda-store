// AR: نصوص الصفحات الثابتة (من نحن، التواصل، المساعدة، السياسات). عدّلها هنا دون لمس المكوّنات.
//     سياسات الشحن والإرجاع والخصوصية والشروط نصوص تجريبية للعرض، وتُراجع قانونياً قبل الإطلاق.
// EN: Copy for the static pages (about, contact, help, policies). Edit here, never the components.
//     The shipping, returns, privacy and terms texts are sample copy for the demo and need a legal review before launch.

export const about = {
  title: "Made for the places you can feel a pulse.",
  text: "Nabda is a small studio making watches and fragrances in short runs. Each piece is designed for the wrist, the neck and the spot behind the ear.",
  story: [
    "We started with a simple observation: a watch and a fragrance live on the same few places on the body, and both are better when they are made with that in mind.",
    "So we design them together. Cases are sized to sit flat on the wrist. Compositions are built to open on warm skin and unfold in stages. Everything is made in small runs, which is why some pieces sell out.",
  ],
  values: [
    { title: "Small runs", text: "We make fewer pieces and check each one by hand before it ships." },
    { title: "Honest materials", text: "Stainless steel, vegetable-tanned leather and carefully sourced aromatic oils." },
    { title: "Made to last", text: "A two-year warranty on every watch, and clear care guidance for every piece." },
  ],
  cta: { label: "Shop the collection", href: "/shop" },
};

export const contactPage = {
  title: "Talk to us",
  text: "Questions about an order, a size or a scent? Write to us and the concierge will reply within one working day.",
  topics: ["Order and delivery", "Returns", "Product question", "Something else"],
  success: "Thank you. Your message is with the concierge and we will reply within one working day.",
};

// AR: صفحات المساعدة والسياسات. كل مفتاح هو الرابط: /help/<key>. layout: "faq" يعرض الأقسام كأسئلة تنفتح.
// EN: Help and policy pages. Each key is the URL: /help/<key>. layout: "faq" shows sections as expandable questions.
export const helpPages = {
  "shipping-returns": {
    title: "Shipping & returns",
    intro: "How long delivery takes, what it costs, and how to send something back.",
    sections: [
      { title: "Delivery", paragraphs: ["Orders are packed within two working days. Standard delivery then takes three to seven working days depending on where you are.", "Shipping is free on orders over $250. Below that, a flat rate of $12 applies."] },
      { title: "Returns", paragraphs: ["You can return any unused item within 30 days of delivery for a full refund. Fragrances must be sealed, and watches must be unworn with the protective film in place."] },
      { title: "How to return", paragraphs: ["Write to the concierge with your order number. We will send a return label and refund you within five working days of receiving the parcel."] },
      { title: "Damaged or wrong item", paragraphs: ["If something arrives damaged or is not what you ordered, tell us within seven days and we will replace it at no cost."] },
    ],
  },
  "product-care": {
    title: "Product care",
    intro: "A few habits that keep a watch accurate and a fragrance true.",
    sections: [
      { title: "Watches", paragraphs: ["Keep leather straps dry and rotate between straps if you wear a watch daily. Rinse steel bracelets with fresh water and dry them with a soft cloth.", "Water resistance is listed on every product page. Do not press the crown while the watch is wet."] },
      { title: "Fragrances", paragraphs: ["Store bottles upright, away from sunlight and heat. A drawer or a shelf out of the bathroom is ideal.", "Apply to clean, warm skin: the wrist, the neck and behind the ear. One or two sprays are enough."] },
      { title: "Servicing", paragraphs: ["Quartz watches need a new battery every two to three years. Automatic watches should be serviced every five years. Write to us and we will arrange it."] },
    ],
  },
  faq: {
    title: "Frequently asked questions",
    intro: "The quick answers. If yours is not here, the concierge is happy to help.",
    layout: "faq",
    sections: [
      { title: "How long does delivery take?", paragraphs: ["Three to seven working days after your order is packed."] },
      { title: "Is shipping free?", paragraphs: ["Yes, on orders over $250. Below that, a flat rate of $12 applies."] },
      { title: "Can I return a fragrance?", paragraphs: ["Yes, within 30 days, as long as the bottle is sealed."] },
      { title: "What is the warranty on watches?", paragraphs: ["Every watch has a two-year warranty against manufacturing defects."] },
      { title: "How do I choose a watch size?", paragraphs: ["Our cases range from 36 to 41 mm. Smaller wrists usually sit best with 36 to 38 mm."] },
      { title: "Why do some items say only a few are left?", paragraphs: ["We make small runs. When a run sells out, the next one may take weeks."] },
    ],
  },
  privacy: {
    title: "Privacy policy",
    intro: "What we collect, why, and the choices you have.",
    updated: "November 2026",
    sections: [
      { title: "What we collect", paragraphs: ["Only what we need to fulfil an order or answer you: your name, delivery address, email address and the messages you send us."] },
      { title: "How we use it", paragraphs: ["To process and deliver orders, to reply to your questions and, if you subscribe, to send the seasonal newsletter. We do not sell your data."] },
      { title: "Your choices", paragraphs: ["You can ask us to see, correct or delete your data at any time. You can unsubscribe from the newsletter from any email."] },
      { title: "Cookies", paragraphs: ["We use your browser's storage to remember the contents of your cart. We do not use advertising trackers."] },
    ],
  },
  terms: {
    title: "Terms of sale",
    intro: "The basic rules for buying from Nabda.",
    updated: "November 2026",
    sections: [
      { title: "Orders", paragraphs: ["An order is accepted when we send you a shipping confirmation. We may cancel an order if an item is out of stock and will refund you in full."] },
      { title: "Prices", paragraphs: ["Prices are in US dollars. Delivery costs are shown at checkout before you place the order."] },
      { title: "Warranty", paragraphs: ["Watches carry a two-year warranty against manufacturing defects. It does not cover accidental damage or normal wear."] },
      { title: "Changes", paragraphs: ["We may update these terms. The version published when you place an order applies to that order."] },
    ],
  },
};
