import Link from "next/link";

// AR: رأس قسم موحّد: عنوان ونص قصير على اليسار ورابط "عرض الكل" على اليمين.
// EN: A shared section header: title and short text on the left, a "view all" link on the right.
export default function SectionHead({ title, text, cta }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div>
        <h2 className="home-section-title font-display text-3xl font-normal leading-tight tracking-tight sm:text-4xl md:text-[2.8rem]">{title}</h2>
        {text && <p className="mt-2 max-w-lg leading-6 text-muted">{text}</p>}
      </div>
      {cta && <Link href={cta.href} className="text-sm underline underline-offset-4 transition hover:text-pulse">{cta.label}</Link>}
    </div>
  );
}
