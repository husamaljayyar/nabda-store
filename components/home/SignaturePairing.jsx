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

        <figure className="relative aspect-[8/5] min-w-0 overflow-hidden rounded-[1.15rem] border border-paper/10 bg-paper/5 shadow-[0_20px_55px_rgb(0_0_0/0.24)]">
          <Image
            src={images.sections.nabdaPairing}
            alt="Nabda perfume bottle with a dark gold-lettered label beside a refined wristwatch"
            fill
            sizes="(min-width: 1024px) 56vw, 100vw"
            quality={86}
            className="object-cover object-center"
          />
        </figure>
      </div>
    </section>
  );
}
