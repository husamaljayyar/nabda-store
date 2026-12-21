// AR: ملف loading.jsx يعرضه Next تلقائياً أثناء انتظار بيانات الصفحة (Suspense تلقائي).
//     يغطي تأخر القاعدة إذا كانت نائمة، فيبدو كجزء من التصميم.
// EN: Next shows loading.jsx automatically while the page data loads (automatic Suspense).
//     It covers the DB wake-up delay so it looks like part of the design.
export default function Loading() {
  return (
    <main className="wrap py-12">
      <img src="/animations/loader.svg" alt="Loading" width="120" height="32" className="h-8 w-28" />
      <div className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-[3/4] animate-pulse rounded-md bg-sand" />
        ))}
      </div>
    </main>
  );
}
