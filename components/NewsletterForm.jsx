"use client";
// AR: "use client" هنا ضرورية لأن النموذج يحتاج حالة (useState) ومعالج حدث (onSubmit)، وهذا لا يعمل في Server Components.
//     هو من الأجزاء التفاعلية القليلة في الموقع، فبقية الصفحات تبقى على السيرفر وخفيفة.
// EN: "use client" is required here because the form needs state (useState) and an event handler (onSubmit),
//     which Server Components cannot do. It is one of the few interactive parts of the site; the rest stays light on the server.
import { useState } from "react";
import { newsletter } from "@/data/site";

export default function NewsletterForm() {
  // AR: useState يحفظ هل أُرسل النموذج؛ تغيّره يعيد رسم المكوّن. EN: useState remembers whether the form was sent; changing it re-renders.
  const [sent, setSent] = useState(false);

  // AR: preventDefault يمنع إعادة تحميل الصفحة. لاحقاً نرسل البريد إلى الباك هنا. EN: preventDefault stops the page reload. Later we send the email to the backend here.
  function handleSubmit(e) {
    e.preventDefault();
    setSent(true);
  }

  if (sent) return <p className="mt-4 text-sm text-pulse-soft" role="status">{newsletter.success}</p>;

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex max-w-sm gap-2">
      <input type="email" required placeholder={newsletter.placeholder} aria-label={newsletter.placeholder}
        className="field-dark min-h-11 min-w-0 flex-1" />
      <button type="submit" className="min-h-11 shrink-0 rounded-full bg-pulse px-5 py-2.5 text-sm font-medium text-paper transition hover:opacity-90">{newsletter.button}</button>
    </form>
  );
}
