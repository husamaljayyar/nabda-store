// The wordmark is placed individually over each perfume bottle's front label/body.
// Percentages are tuned per source photograph so the mark stays on the bottle as cards resize.
const BOTTLE_LABELS = Object.freeze({
  "oud-sunset": {
    left: "50%",
    top: "58%",
    width: "31%",
    fontSize: "clamp(11px, 0.95vw, 15px)",
  },
  "amber-cedar": {
    left: "50%",
    top: "65%",
    width: "27%",
    fontSize: "clamp(11px, 0.9vw, 14px)",
  },
  "white-musk": {
    left: "50%",
    top: "60%",
    width: "29%",
    fontSize: "clamp(10px, 0.85vw, 13px)",
  },
  "night-jasmine": {
    left: "50%",
    top: "70%",
    width: "28%",
    fontSize: "clamp(10px, 0.85vw, 13px)",
  },
  "cedar-studio": {
    left: "50%",
    top: "56%",
    width: "31%",
    fontSize: "clamp(12px, 1vw, 16px)",
  },
  "citrus-veil": {
    left: "57%",
    top: "60%",
    width: "27%",
    fontSize: "clamp(12px, 1vw, 16px)",
  },
});

export default function ProductBottleBrand({ slug }) {
  const label = BOTTLE_LABELS[slug];

  if (!label) return null;

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute z-[20] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center whitespace-nowrap font-display italic leading-none tracking-[-0.075em]"
      style={{
        left: label.left,
        top: label.top,
        width: label.width,
        fontSize: label.fontSize,
        color: "#c49a4e",
        textShadow:
          "0 0.45px 0 #f9e8b8, 0 1.1px 1.5px rgb(70 45 13 / 0.42)",
      }}
    >
      <span>Nabda</span>
      <span
        className="mt-[3px] block h-px w-[66%]"
        style={{
          background:
            "linear-gradient(90deg, transparent, #9b7132 18%, #f5dda0 50%, #a77b39 82%, transparent)",
        }}
      />
    </span>
  );
}
