import Image from "next/image";
import Link from "next/link";
import { images } from "@/data/images";
import { shopHref } from "@/lib/format";

export default function SignaturePairing() {
  return (
    <section className="relative isolate overflow-hidden bg-ink text-paper">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(ellipse 38rem 26rem at 82% 38%, rgb(206 169 103 / 0.13), transparent 72%)",
        }}
      />

      <div className="wrap relative grid gap-9 py-16 md:py-20 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:gap-16">
        <div className="max-w-xl">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-pulse-soft">
            THE NABDA PAIRING
          </p>
          <h2 className="mt-3 font-display text-4xl leading-[1.04] tracking-tight sm:text-5xl">
            One signature.
            <span className="block text-paper/65">Two expressions.</span>
          </h2>
          <p className="mt-5 max-w-md text-[13px] leading-7 text-paper/65">
            A timepiece marks the moment. A fragrance makes it memorable.
            Explore the two sides of an everyday signature, chosen separately
            and made to feel entirely your own.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={shopHref({ kind: "PERFUME" })}
              className="inline-flex items-center gap-2 rounded-full bg-paper px-5 py-3 text-[11px] font-semibold text-ink transition-colors hover:bg-white"
            >
              Explore fragrances <span aria-hidden="true">→</span>
            </Link>
            <Link
              href={shopHref({ kind: "WATCH" })}
              className="inline-flex items-center gap-2 rounded-full border border-paper/25 px-5 py-3 text-[11px] font-semibold text-paper transition-colors hover:border-paper/60"
            >
              Explore watches <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <figure className="group/pairing relative aspect-[8/5] min-w-0 overflow-hidden rounded-[1.25rem] border border-[#c9ad7e]/35 bg-[#11120f] shadow-[0_26px_68px_rgb(0_0_0/0.36)] ring-1 ring-inset ring-paper/10">
          <Image
            src={images.sections.nabdaPairing}
            alt="Nabda perfume bottle with a dark gold-lettered label beside a refined wristwatch"
            fill
            sizes="(min-width: 1024px) 56vw, 100vw"
            quality={95}
            className="object-cover object-center scale-[1.06] transition-transform duration-700 ease-out group-hover/pairing:scale-[1.09] motion-reduce:transition-none"
          />
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.07] via-transparent to-[#1b1d18]/[0.18]" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-[0.9rem] border border-white/10" />
        </figure>
      </div>
    </section>
  );
}
