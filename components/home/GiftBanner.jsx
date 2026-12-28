import Image from "next/image";
import Link from "next/link";
import { giftBanner } from "@/data/site";
import { linkHref } from "@/lib/format";

export default function GiftBanner() {
  return (
    <section className="wrap pt-2 pb-5 md:pt-3 md:pb-7">
      <div className="grid overflow-hidden rounded-[1.15rem] bg-[#e7dece] text-ink shadow-[0_12px_30px_rgb(27_29_24/0.05)] md:min-h-[17rem] md:grid-cols-[0.9fr_1.1fr]">
        <div className="relative z-10 flex flex-col items-start justify-center px-6 py-8 sm:px-9 md:px-10 md:py-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-pulse">The Nabda gift edit</p>
          <h2 className="mt-3 max-w-sm font-display text-[2.25rem] leading-[1.03] tracking-tight md:text-[2.8rem]">{giftBanner.title}</h2>
          <p className="mt-3 max-w-sm text-[13px] leading-6 text-muted">{giftBanner.text}</p>
          <Link href={linkHref(giftBanner.cta)} className="btn btn-dark mt-5 gap-3 px-5 text-[12px] tracking-wide">
            {giftBanner.cta.label}
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </Link>
        </div>
        <div className="group relative min-h-[190px] overflow-hidden sm:min-h-[230px] md:min-h-[17rem]">
          <Image src={giftBanner.image} alt="Thoughtfully wrapped gifts in neutral tones" fill sizes="(min-width: 768px) 58vw, 100vw" className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.025] motion-reduce:transition-none" />
        </div>
      </div>
    </section>
  );
}
