"use client";
import { useState } from "react";
import { contactPage } from "@/data/pages";

// AR: نموذج التواصل. اليوم يعرض رسالة نجاح فقط؛ في مرحلة الباك نرسل الحقول إلى /api/contact (ويُرسل بريد للمتجر).
// EN: The contact form. Today it only shows a success message; in the backend phase the fields go to /api/contact (and an email to the shop).
export default function ContactForm() {
  const [sent, setSent] = useState(false);

  if (sent) return <p className="rounded-md bg-sand/60 p-6 text-pulse" role="status">{contactPage.success}</p>;

  return (
    <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="grid gap-4 sm:grid-cols-2">
      <label className="block text-sm"><span className="mb-1 block text-muted">Name</span><input name="name" required autoComplete="name" className="field" /></label>
      <label className="block text-sm"><span className="mb-1 block text-muted">Email</span><input name="email" type="email" required autoComplete="email" className="field" /></label>
      <label className="block text-sm sm:col-span-2"><span className="mb-1 block text-muted">Topic</span>
        <select name="topic" className="field">{contactPage.topics.map((t) => <option key={t}>{t}</option>)}</select>
      </label>
      <label className="block text-sm sm:col-span-2"><span className="mb-1 block text-muted">Message</span><textarea name="message" required rows={5} className="field" /></label>
      <button type="submit" className="btn btn-dark sm:col-span-2 sm:w-fit">Send message</button>
    </form>
  );
}
