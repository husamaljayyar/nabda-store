import { trust } from "@/data/site";

// AR: أيقونات خطية صغيرة داخل دوائر بلون الورق؛ شريط ثقة هادئ لا يزاحم المنتجات.
// EN: Small line icons inside paper-toned circles; a quiet trust strip that does not compete with products.
const ICONS = {
  truck: <><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" /><circle cx="7.5" cy="17.5" r="1.8" /><circle cx="17.5" cy="17.5" r="1.8" /></>,
  returns: <path d="M4 12a8 8 0 0114-5.3L20 9M20 4v5h-5M20 12a8 8 0 01-14 5.3L4 15M4 20v-5h5" />,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></>,
  chat: <path d="M4 5h16v11H9l-5 4z" />,
};

export default function TrustStrip() {
  return (
    <section className="home-trust-strip border-y border-line/80 bg-white/25" aria-label="Shopping information">
      <ul className="wrap grid grid-cols-2 gap-x-5 gap-y-6 py-7 md:grid-cols-4 md:gap-0 md:py-8">
        {trust.map((item, index) => (
          <li key={item.title} className={`flex items-center gap-3.5 md:px-5 ${index > 0 ? "md:border-s md:border-line/80" : "md:ps-0"}`}>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sand/65 text-pulse">
              <svg viewBox="0 0 24 24" className="size-[19px]" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[item.icon]}</svg>
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold tracking-tight">{item.title}</p>
              <p className="mt-0.5 text-[12px] leading-5 text-muted">{item.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
