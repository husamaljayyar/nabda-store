// AR: الشعار مكوّن React: كلمة nabda مع خط نبض رفيع تحتها. يأخذ لون الكلمة من currentColor فيتكيّف مع أي خلفية،
//     ولون الخط من lineClass (فاتح على الداكن، وأغمق على الفاتح). aria-hidden يخفي الخط الزخرفي عن قارئات الشاشة.
// EN: The logo is a React component: the word nabda with a thin pulse line under it. The word takes currentColor,
//     so it adapts to any background; the line colour comes from lineClass (lighter on dark, deeper on light).
//     aria-hidden hides the decorative line from screen readers. The line draws itself once on load (pulse-draw in globals.css).
export default function Wordmark({ className = "items-center", lineClass = "text-pulse-soft" }) {
  return (
    <span className={`inline-flex flex-col leading-none ${className}`}>
      <span className="font-display text-[2.2rem] tracking-[-0.045em]">nabda</span>
      <svg viewBox="0 0 100 12" className={`mt-1 h-2.5 w-full ${lineClass}`} fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
        <path className="pulse-draw" pathLength="1" d="M0 6H34L39 1L45 11L50 4L53 6H100" />
      </svg>
    </span>
  );
}
