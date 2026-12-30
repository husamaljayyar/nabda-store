"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const IMAGE_WIDTH = 864;
const IMAGE_HEIGHT = 1152;

// Measured from the uploaded 864 × 1152 image: center of the dial face and its inner radius.
const DIAL_CENTER_X = 432;
const DIAL_CENTER_Y = 578;
const DIAL_RADIUS = 230;

const INITIAL_HAND_ANGLES = { hour: 305, minute: 60, second: 0 };

function useInitialHandAngles() {
  const [angles, setAngles] = useState(INITIAL_HAND_ANGLES);

  useEffect(() => {
    const now = new Date();
    const hours = now.getHours() % 12;
    const minutes = now.getMinutes();
    const seconds = now.getSeconds() + now.getMilliseconds() / 1000;

    setAngles({
      hour: (hours + minutes / 60 + seconds / 3600) * 30,
      minute: (minutes + seconds / 60) * 6,
      second: seconds * 6,
    });
  }, []);

  return angles;
}

function taperedHandPath(length, baseWidth, tipWidth, tailLength) {
  const x = DIAL_CENTER_X;
  const y = DIAL_CENTER_Y;
  const shoulderY = y - length * 0.78;
  const tipY = y - length;

  return [
    `M ${x - baseWidth / 2} ${y + tailLength}`,
    `L ${x - tipWidth / 2} ${shoulderY}`,
    `Q ${x} ${tipY - 4} ${x + tipWidth / 2} ${shoulderY}`,
    `L ${x + baseWidth / 2} ${y + tailLength}`,
    "Z",
  ].join(" ");
}

export default function HeroWatch({ className = "size-full", sizes = "340px" }) {
  const { hour: hourAngle, minute: minuteAngle, second: secondAngle } = useInitialHandAngles();

  const hourHand = taperedHandPath(DIAL_RADIUS * 0.5, 12, 3.1, 15);
  const minuteHand = taperedHandPath(DIAL_RADIUS * 0.75, 8, 2.2, 17);
  const secondLength = DIAL_RADIUS * 0.8;

  return (
    <span className={`hero-watch-frame__image absolute inset-0 block transition-transform duration-700 group-hover:scale-[1.025] motion-reduce:transition-none ${className}`}>
      <Image
        src="/images/hero-watch.webp"
        alt="Nabda wristwatch with a cream dial, rose-gold case and brown leather strap."
        width={IMAGE_WIDTH}
        height={IMAGE_HEIGHT}
        priority
        sizes={sizes}
        className="absolute inset-0 h-full w-full object-contain"
      />

      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${IMAGE_WIDTH} ${IMAGE_HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
        focusable="false"
      >
        <g filter="drop-shadow(0 1.5px 2px rgba(24, 20, 16, 0.32))">
          <g transform={`rotate(${hourAngle} ${DIAL_CENTER_X} ${DIAL_CENTER_Y})`}>
            <g className="hero-watch-hour-rotation">
              <path d={hourHand} fill="#25251f" stroke="#12130f" strokeWidth="1.4" />
            </g>
          </g>
          <g transform={`rotate(${minuteAngle} ${DIAL_CENTER_X} ${DIAL_CENTER_Y})`}>
            <g className="hero-watch-minute-rotation">
              <path d={minuteHand} fill="#1e201b" stroke="#11130f" strokeWidth="1.2" />
            </g>
          </g>
          <g transform={`rotate(${secondAngle} ${DIAL_CENTER_X} ${DIAL_CENTER_Y})`}>
            <g className="hero-watch-second-rotation">
              <path
                d={`M ${DIAL_CENTER_X} ${DIAL_CENTER_Y + 20} L ${DIAL_CENTER_X} ${DIAL_CENTER_Y - secondLength}`}
                fill="none"
                stroke="#b5502f"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </g>
          </g>
        </g>

        <circle cx={DIAL_CENTER_X} cy={DIAL_CENTER_Y} r="8.5" fill="#bd9676" stroke="#514438" strokeWidth="1.8" />
        <circle cx={DIAL_CENTER_X} cy={DIAL_CENTER_Y} r="3.1" fill="#26251f" />

      </svg>
    </span>
  );
}
