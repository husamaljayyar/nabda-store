"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const IMAGE_WIDTH = 864;
const IMAGE_HEIGHT = 1152;

// Measured against the supplied 864×1152 image: the inner dial is centered near (432, 579).
const DIAL_CENTER = Object.freeze({ x: 432, y: 579 });
const DIAL_RADIUS = 243;
const HOUR_HAND_LENGTH = DIAL_RADIUS * 0.5;
const MINUTE_HAND_LENGTH = DIAL_RADIUS * 0.75;
const SECOND_HAND_LENGTH = DIAL_RADIUS * 0.8;

function useVisitorLocalTime() {
  const [now, setNow] = useState(null);

  useEffect(() => {
    const update = () => setNow(new Date());

    update();
    const intervalId = window.setInterval(update, 1000);

    return () => window.clearInterval(intervalId);
  }, []);

  return now;
}

export default function HeroWatch({ className = "" }) {
  const now = useVisitorLocalTime();
  const hours = now ? now.getHours() : 10;
  const minutes = now ? now.getMinutes() : 10;
  const seconds = now ? now.getSeconds() : 0;

  const hourAngle = (hours % 12) * 30 + minutes * 0.5 + seconds / 120;
  const minuteAngle = minutes * 6 + seconds * 0.1;
  const secondAngle = seconds * 6;
  const localTime = now
    ? now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    : "10:10:00";

  const pivot = "translate(" + DIAL_CENTER.x + " " + DIAL_CENTER.y + ") rotate(";
  const hourPath = "M -6 12 L -2.5 -" + (HOUR_HAND_LENGTH - 12)
    + " Q 0 -" + HOUR_HAND_LENGTH + " 2.5 -" + (HOUR_HAND_LENGTH - 12) + " L 6 12 Z";
  const minutePath = "M -4 13 L -1.6 -" + (MINUTE_HAND_LENGTH - 12)
    + " Q 0 -" + MINUTE_HAND_LENGTH + " 1.6 -" + (MINUTE_HAND_LENGTH - 12) + " L 4 13 Z";

  return (
    <div className={className}>
      <div className="hero-watch-frame">
        <span className="hero-watch-frame__image absolute inset-0 block">
          <Image
            src="/images/hero-watch.webp"
            alt="Nabda wristwatch with a round light dial, rose-gold case and brown leather strap; its hands show your local time."
            width={IMAGE_WIDTH}
            height={IMAGE_HEIGHT}
            priority
            sizes="(min-width: 1024px) 340px, (min-width: 768px) 42vw, 176px"
            className="absolute inset-0 h-full w-full object-contain"
          />

          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={IMAGE_WIDTH}
            height={IMAGE_HEIGHT}
            viewBox="0 0 864 1152"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              <filter id="hero-watch-hand-shadow" x="-40%" y="-40%" width="180%" height="180%">
                <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#1b1d18" floodOpacity="0.28" />
              </filter>
            </defs>

            <g transform={pivot + hourAngle + ")"} filter="url(#hero-watch-hand-shadow)">
              <path d={hourPath} fill="#24251f" />
            </g>

            <g transform={pivot + minuteAngle + ")"} filter="url(#hero-watch-hand-shadow)">
              <path d={minutePath} fill="#24251f" />
            </g>

            <g
              className="hero-watch__second-hand"
              transform={pivot + secondAngle + ")"}
              filter="url(#hero-watch-hand-shadow)"
            >
              <path
                d={"M 0 15 L 0 -" + SECOND_HAND_LENGTH}
                fill="none"
                stroke="#b5502f"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path d="M 0 13 L 0 25" stroke="#b5502f" strokeWidth="3" strokeLinecap="round" />
            </g>

            <circle
              cx={DIAL_CENTER.x}
              cy={DIAL_CENTER.y}
              r="7"
              fill="#c9b89f"
              stroke="#766451"
              strokeWidth="1.5"
              filter="url(#hero-watch-hand-shadow)"
            />
            <circle cx={DIAL_CENTER.x} cy={DIAL_CENTER.y} r="2.7" fill="#b5502f" />
          </svg>
        </span>
      </div>

      <p className="mt-1 text-center text-[9px] font-semibold uppercase tracking-[0.18em] text-paper/60" aria-live="off">
        Local time · {localTime}
      </p>
    </div>
  );
}
