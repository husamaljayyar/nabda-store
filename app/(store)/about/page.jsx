import Image from "next/image";
import Link from "next/link";
import { about } from "@/data/pages";
import { images } from "@/data/images";

export const metadata = { title: "About", description: about.text };

// AR: ساعة تتحرك وعطر يتصاعد: صورتان متحركتان من ملفات SVG مستقلة في public/animations.
// EN: A moving watch and a rising mist: two animated images from separate SVG files in public/animations.
const motion = [
  { src: "/animations/watch-ticking.svg", label: "Time", w: 200, h: 280 },
  { src: "/animations/perfume-mist.svg", label: "Scent", w: 200, h: 260 },
];

export default function AboutPage() {
  return (
    <main id="main">
      <section className="wrap grid items-center gap-10 py-14 md:py-20 lg:grid-cols-2">
        <div>
          <h1 className="font-display text-5xl leading-[1.05] md:text-6xl">{about.title}</h1>
          <p className="mt-6 max-w-md leading-8 text-muted">{about.text}</p>
          <Link href={about.cta.href} className="btn btn-dark mt-8">{about.cta.label}</Link>
        </div>
        <div className="grain relative aspect-[4/3] overflow-hidden rounded-md bg-sand">
          <Image src={images.about} alt="Hands repairing a wristwatch with precision tools" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
      </section>

      <section id="making" className="bg-ink text-paper">
        <div className="wrap grid items-center gap-12 py-16 lg:grid-cols-[1.2fr_1fr]">
          <div className="max-w-xl space-y-5 leading-8 text-paper/75">
            {about.story.map((p) => <p key={p}>{p}</p>)}
          </div>
          <ul className="grid grid-cols-2 gap-4">
            {motion.map((m) => (
              <li key={m.label} className="overflow-hidden rounded-md bg-[#242720]">
                <img src={m.src} alt="" width={m.w} height={m.h} className="aspect-[4/5] w-full object-cover" />
                <p className="p-3 text-center font-display text-xl">{m.label}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap py-16">
        <ul className="grid gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-3">
          {about.values.map((v) => (
            <li key={v.title} className="bg-paper p-8">
              <h2 className="font-display text-3xl">{v.title}</h2>
              <p className="mt-2 leading-7 text-muted">{v.text}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
