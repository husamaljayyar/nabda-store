// The wordmark is rendered as real text, positioned within each blank bottle label.
// This keeps it crisp at every card size and avoids relying on a tiny raster overlay.
const BOTTLE_LABELS = Object.freeze({
  "cedar-studio": {
    left: "50%",
    top: "58%",
  },
  "citrus-veil": {
    left: "50%",
    top: "59%",
  },
});

export default function ProductBottleBrand({ slug }) {
  const label = BOTTLE_LABELS[slug];

  if (!label) return null;

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute z-[8] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-display text-[clamp(11px,1.15vw,17px)] font-semibold italic leading-none tracking-[-0.075em]"
      style={{
        left: label.left,
        top: label.top,
        backgroundImage:
          "linear-gradient(180deg, #f8e9bd 0%, #d5b36e 24%, #a87935 55%, #edcf82 78%, #956a2d 100%)",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        WebkitTextFillColor: "transparent",
        filter: "drop-shadow(0 0.7px 0.8px rgb(72 47 13 / 0.48))",
      }}
    >
      Nabda
      <span
        className="mx-auto mt-[2px] block h-px w-[62%]"
        style={{
          background:
            "linear-gradient(90deg, transparent, #b88a42 20%, #f0d38b 50%, #a97935 80%, transparent)",
        }}
      />
    </span>
  );
}
