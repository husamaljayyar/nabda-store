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

      <div className="wrap relative grid gap-9 py-12 md:py-14 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:gap-16">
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

        <figure className="group/pairing relative isolate aspect-[8/5] min-w-0 overflow-hidden rounded-[1.25rem] border border-[#c9ad7e]/35 bg-[#11120f] shadow-[0_26px_68px_rgb(0_0_0/0.36)] ring-1 ring-inset ring-paper/10">
          <div className="absolute inset-0 grid grid-cols-2 gap-px bg-[#c9ad7e]/45">
            <div className="relative min-w-0 overflow-hidden bg-[#11120f]">
              <Image
                src={images.products["oud-sunset"]}
                alt="Oud Sunset fragrance bottle in a warm, dark product photograph"
                fill
                sizes="(min-width: 1024px) 28vw, 50vw"
                quality={95}
                className="object-cover object-center scale-[1.06] transition-transform duration-700 ease-out group-hover/pairing:scale-[1.09] motion-reduce:transition-none"
              />
            </div>
            <div className="relative min-w-0 overflow-hidden bg-[#11120f]">
              <Image
                src={images.products["tide-chronograph"]}
                alt="Tide Chronograph wristwatch product photograph"
                fill
                sizes="(min-width: 1024px) 28vw, 50vw"
                quality={95}
                style={{ filter: "sepia(0.18) saturate(0.86) contrast(1.04)" }}
                className="object-cover object-center scale-[1.06] transition-transform duration-700 ease-out group-hover/pairing:scale-[1.09] motion-reduce:transition-none"
              />
            </div>
          </div>
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.06] via-transparent to-[#1b1d18]/[0.28]" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-[#11120f]/65 to-transparent px-5 pb-4 pt-10 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/80">
            <span>Fragrance</span>
            <span>Timepiece</span>
          </div>
          <span aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-[0.9rem] border border-white/10" />
        </figure>
      </div>
    </section>
  );
}
