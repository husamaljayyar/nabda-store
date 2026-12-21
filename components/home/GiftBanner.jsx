import Image from "next/image";
import Link from "next/link";
import { giftBanner } from "@/data/site";
import { linkHref } from "@/lib/format";

export default function GiftBanner() {
  return (
    <section className="wrap py-6">
      <div className="grid overflow-hidden rounded-[1.25rem] bg-[#e7dece] text-ink shadow-[0_12px_36px_rgb(27_29_24/0.055)] md:grid-cols-[0.88fr_1.12fr]">
        <div className="relative z-10 flex flex-col items-start justify-center px-7 py-9 sm:px-10 md:px-12 md:py-12">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-pulse">The Nabda gift edit</p>
          <h2 className="mt-3 max-w-sm font-display text-[2.55rem] leading-[1.02] tracking-[-0.025em] md:text-[3.25rem]">{giftBanner.title}</h2>
          <p className="mt-4 max-w-sm text-[13px] leading-6 text-muted">{giftBanner.text}</p>
          <Link href={linkHref(giftBanner.cta)} className="btn btn-dark mt-7 gap-3 px-6 text-[12px] tracking-wide">
            {giftBanner.cta.label}
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
          </Link>
        </div>
        <div className="group relative min-h-64 overflow-hidden md:min-h-[25rem]">
          <Image src={giftBanner.image} alt="Thoughtfully wrapped gifts in neutral tones" fill sizes="(min-width: 768px) 58vw, 100vw" className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.025] motion-reduce:transition-none" />
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1b1d18]/10 via-transparent to-transparent" />
        </div>
      </div>
    </section>
  );
}
