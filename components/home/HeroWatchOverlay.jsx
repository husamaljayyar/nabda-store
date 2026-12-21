// AR: طبقة عقرب ثوانٍ شفافة فوق وجه الساعة المصوّر في صورة Hero الرئيسية.
//     تبقى الصورة وعقاربها الأصلية كما هي؛ نضيف حركة ثوانٍ دقيقة فوق القرص فقط.
// EN: A transparent sweeping second hand sits over the photographed dial in the main Hero image.
//     The original photo, colors and photographed hour/minute hands remain untouched.
export default function HeroWatchOverlay() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 400 400"
      className="pointer-events-none absolute left-[50.8%] top-[59.5%] z-10 aspect-square w-[86%] -translate-x-1/2 -translate-y-1/2"
      aria-hidden="true"
      focusable="false"
    >
      <style>{`
        .hero-photo-second {
          transform-box: view-box;
          transform-origin: 50% 50%;
          filter: drop-shadow(0 1px 1px rgba(0, 0, 0, .2));
          animation: hero-photo-second-sweep 60s linear infinite;
        }
        @keyframes hero-photo-second-sweep {
          from { transform: rotate(270deg); }
          to { transform: rotate(630deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-photo-second {
            animation: none;
          }
        }
      `}</style>

      {/* Slim terracotta seconds hand, matching Nabda's accent without covering the photographed dial. */}
      <g className="hero-photo-second">
        <path d="M200 226 L198.5 207 L199 24 L201 24 L201.5 207 Z" fill="#b5502f" />
        <path d="M200 226 L198.5 242 L201.5 242 Z" fill="#b5502f" />
      </g>

      {/* Small center pin sits over the photographed pivot. */}
      <circle cx="200" cy="200" r="6" fill="#c8bca9" stroke="#6f6255" strokeWidth="1.8" />
      <circle cx="200" cy="200" r="2.5" fill="#b5502f" />
    </svg>
  );
}
