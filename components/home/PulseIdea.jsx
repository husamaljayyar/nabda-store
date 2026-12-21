import { idea } from "@/data/site";

// AR: قسم فكرة العلامة: نص ثابت من ملف البيانات، فيبقى Server Component. الخط الزخرفي ملف SVG متحرك مستقل.
//     المواضع الثلاثة (المعصم والرقبة وخلف الأذن) أماكن وليست خطوات، فلا ترقيم.
// EN: The brand-idea section: static copy from the data file, so it stays a Server Component. The decorative line is a separate animated SVG file.
//     The three spots (wrist, neck, behind the ear) are places, not steps, so no numbering.
export default function PulseIdea() {
  return (
    <section id="idea" className="scroll-mt-24 bg-sand">
      <div className="wrap grid gap-12 py-20 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="font-display text-5xl leading-[1.05] md:text-6xl">{idea.title}</h2>
          <img src="/animations/pulse-line.svg" alt="" width="260" height="35" className="mt-6 h-9 w-64" />
          <p className="mt-6 max-w-sm leading-8 text-muted">{idea.text}</p>
        </div>
        <ul className="divide-y divide-ink/10 border-y border-ink/10">
          {idea.points.map((p) => (
            <li key={p.title} className="py-6">
              <h3 className="font-display text-2xl">{p.title}</h3>
              <p className="mt-1 max-w-md text-sm leading-7 text-muted">{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
