import Image from "next/image";
import Link from "next/link";
import { images } from "@/data/images";
import { shopHref } from "@/lib/format";

export default function SignaturePairing() {
  return (
    <section className="home-signature-pairing relative isolate grid overflow-hidden bg-[#1b1d18] text-paper lg:grid-cols-[44%_56%]">
      <div className="relative flex min-h-[500px] items-center px-6 py-16 sm:px-10 lg:min-h-[560px] lg:px-[clamp(3rem,6.25vw,6.5rem)] lg:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 34rem 28rem at 0% 100%, rgb(151 104 67 / 0.13), transparent 72%)",
          }}
        />

        <div className="relative z-10 max-w-xl">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c58a68] sm:text-[11px]">
            THE NABDA PAIRING
          </p>

          <h2 className="mt-7 font-display text-[clamp(3.1rem,4.25vw,4.35rem)] leading-[0.99] tracking-[-0.035em]">
            One signature.
            <span className="mt-1 block text-[#d9c5aa]">Two expressions.</span>
          </h2>

          <p className="mt-6 max-w-[28rem] text-[14px] leading-[1.85] text-paper/75 sm:text-[15px]">
            A timepiece gives the day its rhythm. A fragrance gives it a lasting impression.
            Explore two distinct expressions of personal style, selected separately
            and brought together in a signature that feels unmistakably yours.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={shopHref({ kind: "PERFUME" })}
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-paper px-6 py-3 text-[12px] font-semibold text-ink transition-colors hover:bg-white"
            >
              Explore fragrances <span aria-hidden="true">→</span>
            </Link>
            <Link
              href={shopHref({ kind: "WATCH" })}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-paper/30 px-6 py-3 text-[12px] font-semibold text-paper transition-colors hover:border-paper/65 hover:bg-white/[0.04]"
            >
              Explore watches <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>

      <figure className="group/pairing relative min-h-[360px] overflow-hidden bg-[#241c16] sm:min-h-[440px] lg:min-h-[560px]">
        <Image
          src={images.sections.nabdaPairing}
          alt="Nabda perfume bottle and a refined wristwatch arranged together in a warm, dark studio"
          fill
          priority={false}
          sizes="(min-width: 1024px) 56vw, 100vw"
          quality={95}
          className="object-cover object-center transition-transform duration-700 ease-out group-hover/pairing:scale-[1.025] motion-reduce:transition-none"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.035] via-transparent to-[#1b1d18]/[0.18]"
        />
      </figure>
    </section>
  );
}
