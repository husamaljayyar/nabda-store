// AR: محتوى بوت الأسئلة السريعة. كل موضوع: عنوان للزر، كلمات مفتاحية للكتابة الحرة، جواب، ورابط اختياري.
//     عند ربط الباك يمكن استبدال findAnswer باستدعاء لنموذج ذكاء اصطناعي دون تغيير الواجهة.
// EN: Copy for the quick-answer bot. Each topic has a button label, keywords for free typing, an answer and an optional link.
//     With the backend, findAnswer can be swapped for a call to an AI model without touching the UI.
export const chat = {
  title: "Nabda concierge",
  status: "Usually replies in seconds",
  greeting: "Hello, I'm the Nabda concierge. What can I help you with?",
  placeholder: "Type your question",
  fallback: "I'm not sure about that one. Our concierge can answer it personally.",
  topics: [
    { id: "shipping", label: "Shipping", keywords: ["ship", "deliver", "delivery", "arrive", "how long"],
      answer: "Orders are packed within two working days and arrive in three to seven. Shipping is free over $250, otherwise a flat $12.", link: { label: "Shipping & returns", href: "/help/shipping-returns" } },
    { id: "returns", label: "Returns", keywords: ["return", "refund", "exchange", "send back"],
      answer: "You can return unused items within 30 days for a full refund. Fragrances must be sealed.", link: { label: "How to return", href: "/help/shipping-returns" } },
    { id: "warranty", label: "Watch warranty", keywords: ["warranty", "guarantee", "repair", "service", "battery"],
      answer: "Every watch has a two-year warranty. We also arrange battery changes and servicing.", link: { label: "Product care", href: "/help/product-care" } },
    { id: "size", label: "Choosing a size", keywords: ["size", "wrist", "fit", "mm", "ml"],
      answer: "Our watch cases range from 36 to 41 mm; smaller wrists usually sit best with 36 to 38 mm. Fragrances come in 50 ml and 100 ml.", link: { label: "Browse watches", href: "/shop?kind=WATCH" } },
    { id: "gifts", label: "Gift ideas", keywords: ["gift", "present", "birthday", "under"],
      answer: "Everything at or below $250 is in our gift edit.", link: { label: "Gifts under $250", href: "/shop?max=250" } },
  ],
};

// AR: يطابق نص الزائر بموضوع: أول موضوع تظهر إحدى كلماته. null إن لم يوجد. EN: Matches the visitor's text to a topic: the first whose keyword appears. null if none.
export function findAnswer(text) {
  const t = text.toLowerCase();
  return chat.topics.find((topic) => topic.keywords.some((k) => t.includes(k))) ?? null;
}
