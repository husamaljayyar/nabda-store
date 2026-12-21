// AR: رأس موحّد لصفحات المعلومات: عنوان ونص قصير على شريط رملي، مع خط النبض المتحرك (ملف SVG مستقل).
// EN: A shared header for info pages: a title and short text on a sand band, with the animated pulse line (a separate SVG file).
export default function PageHeader({ title, text }) {
  return (
    <header className="bg-sand">
      <div className="wrap py-14 md:py-20">
        <h1 className="max-w-2xl font-display text-5xl leading-[1.05] md:text-6xl">{title}</h1>
        <img src="/animations/pulse-line.svg" alt="" width="260" height="35" className="mt-5 h-9 w-64" />
        {text && <p className="mt-5 max-w-xl leading-8 text-muted">{text}</p>}
      </div>
    </header>
  );
}
