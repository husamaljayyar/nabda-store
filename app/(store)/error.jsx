"use client";
// AR: error.jsx اسم خاص في Next: يلتقط أي خطأ غير متوقع أثناء رسم الصفحة ويعرض بديلاً بدل شاشة بيضاء.
//     يجب أن يكون "use client" لأن Next يمرّر له دالة reset ونحتاج حدث نقر لإعادة المحاولة.
// EN: error.jsx is a special name in Next: it catches any unexpected error while rendering the page and shows a fallback instead of a blank screen.
//     It must be "use client" because Next passes it a reset function and we need a click handler to retry.
export default function Error({ reset }) {
  return (
    <main id="main" className="wrap py-24 text-center">
      <h1 className="font-display text-5xl">Something went wrong</h1>
      <p className="mt-3 text-muted">An unexpected error occurred. Please try again.</p>
      <button type="button" onClick={reset} className="btn btn-dark mt-8">Try again</button>
    </main>
  );
}
