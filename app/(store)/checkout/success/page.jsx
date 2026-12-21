import SuccessView from "@/components/checkout/SuccessView";
import { getOrderForConfirmation } from "@/server/queries/orders";

export const metadata = { title: "Order confirmed", robots: { index: false } };

// AR: صفحة سيرفر async: في Next الحديث searchParams وعد (Promise) فننتظره بـ await. قراءتها تجعل الصفحة ديناميكية (تُبنى عند كل طلب لا وقت البناء).
// EN: An async server page: in modern Next, searchParams is a Promise, so we await it. Reading it makes the page dynamic (built per request, not at build time).
export default async function SuccessPage({ searchParams }) {
  const { ref, key } = await searchParams;
  const order = await getOrderForConfirmation(ref, key);
  return (
    <main id="main" className="wrap py-16">
      <SuccessView order={order} />
    </main>
  );
}
