"use client";
// AR: بوت أسئلة سريعة أسفل الصفحة: أزرار جاهزة وكتابة حرة تُطابق كلمات مفتاحية من data/chat.js، وإن لم يفهم يحوّل للكونسيرج (واتساب أو صفحة التواصل).
//     لا يستخدم أي خدمة خارجية، فهو مجاني وسريع. لاحقاً تُستبدل ask بطلب إلى /api/chat دون تغيير الشكل.
// EN: A quick-answer bot at the bottom of the page: ready buttons and free typing matched to keywords from data/chat.js; if it cannot tell, it hands over to the concierge (WhatsApp or the contact page).
//     It uses no external service, so it is free and fast. Later, ask can be swapped for a request to /api/chat without changing the UI.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { chat, findAnswer } from "@/data/chat";
import { contact } from "@/data/site";

const handover = contact.whatsapp
  ? { label: "Chat on WhatsApp", href: `https://wa.me/${contact.whatsapp}` }
  : { label: "Contact the concierge", href: "/contact" };

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([{ from: "bot", text: chat.greeting }]);
  const end = useRef(null);
  const timer = useRef(0);

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [messages, typing, open]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // AR: يضيف سؤال الزائر، ثم بعد لحظة قصيرة (تعطي إحساس الكتابة) يضيف الجواب. EN: Adds the visitor's question, then after a short beat (a typing feel) the answer.
  function ask(text, topic = findAnswer(text)) {
    setMessages((m) => [...m, { from: "me", text }]);
    setTyping(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, topic ? { from: "bot", text: topic.answer, link: topic.link } : { from: "bot", text: chat.fallback, link: handover }]);
    }, 700);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const input = e.currentTarget.elements.question;
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    ask(text);
  }

  return (
    <div className="pointer-events-none fixed end-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 flex flex-col items-end gap-3 sm:end-6 sm:bottom-6 [&>*]:pointer-events-auto">
      {open && (
        <section aria-label={chat.title} className="flex h-[30rem] max-h-[calc(100dvh-6.5rem)] w-[22rem] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-line bg-paper shadow-2xl">
          <header className="flex items-center justify-between bg-ink px-5 py-4 text-paper">
            <div>
              <p className="font-display text-xl leading-none">{chat.title}</p>
              <p className="mt-1 text-xs text-paper/60">{chat.status}</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="grid size-8 place-items-center rounded-full transition hover:bg-paper/10">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={m.from === "me" ? "flex justify-end" : "flex justify-start"}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 leading-6 ${m.from === "me" ? "bg-ink text-paper" : "bg-sand"}`}>
                  <p>{m.text}</p>
                  {m.link && <Link href={m.link.href} className="mt-1 inline-block font-medium text-pulse underline underline-offset-4">{m.link.label}</Link>}
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex w-fit gap-1 rounded-2xl bg-sand px-4 py-3" aria-label="Typing">
                {[0, 150, 300].map((d) => <span key={d} className="size-1.5 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${d}ms` }} />)}
              </div>
            )}
            <div ref={end} />
          </div>

          <div className="flex flex-wrap gap-2 border-t border-line px-4 pt-3">
            {chat.topics.map((t) => (
              <button key={t.id} type="button" onClick={() => ask(t.label, t)} className="rounded-full border border-line px-3 py-1 text-xs transition hover:border-ink">{t.label}</button>
            ))}
          </div>
          <form onSubmit={handleSubmit} className="flex gap-2 p-4">
            <input name="question" aria-label={chat.placeholder} placeholder={chat.placeholder} autoComplete="off" className="field min-w-0 flex-1 rounded-full" />
            <button type="submit" className="btn btn-dark px-5">Send</button>
          </form>
        </section>
      )}

      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? "Close chat" : "Open chat"}
        className="grid size-12 place-items-center rounded-full bg-pulse text-paper shadow-lg transition hover:scale-105 active:scale-[0.98] focus-visible:outline-offset-4 sm:size-14 motion-reduce:transform-none motion-reduce:transition-none">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M4 5h16v11H9l-5 4V5z" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}
