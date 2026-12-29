import Link from "next/link";
import { contact, shipping } from "@/data/site";

const services = [
  {
    number: "01",
    eyebrow: "DELIVERY & RETURNS",
    title: "Clear from the start.",
    text: "Complimentary shipping on orders over $" + shipping.freeOver + ", with delivery and return details available before checkout.",
    href: "/help/shipping-returns",
    action: "Shipping information",
  },
  {
    number: "02",
    eyebrow: "PRODUCT CARE",
    title: "Made to be kept.",
    text: "Straightforward guidance for watch straps, water resistance and fragrance storage, so every piece stays at its best.",
    href: "/help/product-care",
    action: "Read the care guide",
  },
  {
    number: "03",
    eyebrow: "PERSONAL ASSISTANCE",
    title: "A little help, when needed.",
    text: "Questions before choosing? Our concierge is available " + contact.hours.toLowerCase() + ".",
    href: "/contact",
    action: "Talk to Nabda",
  },
];

export default function ServiceHighlights() {
  return (
    <section className="home-experience-band border-y border-line/70 bg-[#eee7dc]/75">
      <div className="wrap py-16 md:py-[4.5rem]">
        <div className="max-w-2xl">
          <p className="home-section-eyebrow text-[10px] font-semibold uppercase tracking-[0.2em] text-pulse">The Nabda experience</p>
          <h2 className="home-section-title mt-3 font-display text-3xl leading-tight tracking-tight sm:text-4xl">Good to know, before you choose.</h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-muted">Thoughtful details make choosing online feel simple. Here is what to expect from Nabda.</p>
        </div>
        <div className="mt-9 grid gap-4 md:grid-cols-3">
          {services.map((service) => (
            <article key={service.number} className="home-service-card flex min-h-[230px] flex-col rounded-xl border border-line/80 bg-paper/75 p-6 shadow-[0_4px_18px_rgb(27_29_24/0.035)] sm:p-7">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold tracking-[0.18em] text-pulse">{service.eyebrow}</span>
                <span className="font-display text-2xl text-ink/25">{service.number}</span>
              </div>
              <h3 className="mt-6 font-display text-[1.6rem] leading-tight">{service.title}</h3>
              <p className="mt-3 text-[14px] leading-7 text-muted">{service.text}</p>
              <Link href={service.href} className="mt-auto inline-flex items-center gap-2 pt-6 text-[12px] font-semibold underline decoration-line underline-offset-4 transition-colors hover:text-pulse">
                {service.action}<span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
