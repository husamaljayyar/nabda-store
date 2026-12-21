import { contact } from "@/data/site";
import { contactPage } from "@/data/pages";
import PageHeader from "@/components/pages/PageHeader";
import ContactForm from "@/components/pages/ContactForm";

export const metadata = { title: "Contact", description: contactPage.text };

export default function ContactPage() {
  const details = [
    ["Email", contact.email, `mailto:${contact.email}`],
    contact.whatsapp && ["WhatsApp", `+${contact.whatsapp}`, `https://wa.me/${contact.whatsapp}`],
    ["Hours", contact.hours],
  ].filter(Boolean);

  return (
    <main id="main">
      <PageHeader title={contactPage.title} text={contactPage.text} />
      <div className="wrap grid gap-12 py-14 lg:grid-cols-[1.5fr_1fr]">
        <ContactForm />
        <dl className="h-fit space-y-5 rounded-md bg-sand/60 p-6 text-sm">
          {details.map(([label, value, href]) => (
            <div key={label}>
              <dt className="text-muted">{label}</dt>
              <dd className="mt-0.5 font-medium">{href ? <a href={href} className="underline underline-offset-4 transition hover:text-pulse">{value}</a> : value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </main>
  );
}
