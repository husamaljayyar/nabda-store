import Image from "next/image";
import { atelier } from "@/data/site";

export default function Atelier() {
  return (
    <section id="atelier" className="scroll-mt-24 bg-ink text-paper">
      <div className="wrap grid items-center gap-12 py-20 lg:grid-cols-2">
        <div>
          <h2 className="max-w-md font-display text-4xl leading-snug md:text-5xl">{atelier.title}</h2>
          <ul className="mt-8 divide-y divide-paper/10 border-y border-paper/10">
            {atelier.points.map((p) => (
              <li key={p.title} className="py-5">
                <h3 className="font-medium">{p.title}</h3>
                <p className="mt-1 text-sm leading-7 text-paper/65">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative aspect-square overflow-hidden rounded-md">
          <Image src={atelier.image} alt={atelier.imageAlt} fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
        </div>
      </div>
    </section>
  );
}
