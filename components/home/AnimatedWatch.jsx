// AR: ساعة SVG مضمّنة داخل الواجهة حتى تعمل حركة العقارب مباشرة في DOM،
//     بدل الاعتماد على تشغيل الحركة داخل عنصر صورة خارجي.
// EN: Inline SVG keeps the animated hands in the live DOM instead of relying on
//     animation playback inside an external image element.
export default function AnimatedWatch({ className = "" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 280"
      fill="none"
      className={className}
      role="img"
      aria-label="Nabda watch with smoothly moving hands"
      focusable="false"
    >
      <title>Nabda watch with smoothly moving hands</title>
      <defs>
        <linearGradient id="nabda-watch-case" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d9a888" />
          <stop offset=".55" stopColor="#b97d5a" />
          <stop offset="1" stopColor="#8f5a3c" />
        </linearGradient>
      </defs>
      <style>{`
        .nabda-watch-hand {
          transform-box: view-box;
          transform-origin: 50% 50%;
        }
        .nabda-watch-hand--second {
          animation: nabda-second-hand-sweep 60s linear infinite;
        }
        .nabda-watch-hand--minute {
          animation: nabda-minute-hand-sweep 3600s linear infinite;
        }
        .nabda-watch-hand--hour {
          animation: nabda-hour-hand-sweep 43200s linear infinite;
        }
        @keyframes nabda-second-hand-sweep {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes nabda-minute-hand-sweep {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes nabda-hour-hand-sweep {
          from { transform: rotate(305deg); }
          to { transform: rotate(665deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .nabda-watch-hand--second,
          .nabda-watch-hand--minute,
          .nabda-watch-hand--hour {
            animation: none;
          }
        }
      `}</style>

      <path d="M76 0h48l4 80H72zM72 200h56l-4 80H76z" fill="#2c211b" />
      <circle cx="100" cy="140" r="62" fill="url(#nabda-watch-case)" />
      <circle cx="100" cy="140" r="54" fill="#f2ede4" />
      <g stroke="#1b1d18" strokeLinecap="round">
        <path d="M100 92v8M100 180v8M52 140h8M140 140h8" strokeWidth="3" />
        <path d="M124 98l-4 7M148 116l-7 4M148 164l-7-4M124 182l-4-7M76 182l4-7M52 164l7-4M52 116l7 4M76 98l4 7" strokeWidth="1.4" />
      </g>
      <text x="100" y="118" textAnchor="middle" fontSize="7" letterSpacing="3" fontFamily="Georgia, serif" fill="#1b1d18">
        NABDA
      </text>

      {/* Hour hand stays nearly still; the minute and second hands rotate around the dial center. */}
      <path
        d="M100 140V104"
        stroke="#1b1d18"
        strokeWidth="3.5"
        strokeLinecap="round"
        className="nabda-watch-hand nabda-watch-hand--hour"
      />
      <path
        className="nabda-watch-hand nabda-watch-hand--minute"
        d="M100 144V96"
        stroke="#1b1d18"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        className="nabda-watch-hand nabda-watch-hand--second"
        d="M100 152V90"
        stroke="#b5502f"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="100" cy="140" r="3.5" fill="#b5502f" />
    </svg>
  );
}
