import Image from "next/image";

// These two catalog photos contain a blank physical bottle label.
// Keep the mark constrained to that label; all other products render without it.
const BOTTLE_LABELS = Object.freeze({
  "cedar-studio": {
    left: "39%",
    top: "48%",
    width: "22%",
    height: "13%",
  },
  "citrus-veil": {
    left: "39%",
    top: "48%",
    width: "22%",
    height: "13%",
  },
});

export default function ProductBottleBrand({ slug }) {
  const label = BOTTLE_LABELS[slug];

  if (!label) return null;

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute z-[3] block"
      style={{
        left: label.left,
        top: label.top,
        width: label.width,
        height: label.height,
      }}
    >
      <Image
        src="/images/branding/nabda-gold-script.svg"
        alt=""
        fill
        sizes="96px"
        className="object-contain"
      />
    </span>
  );
}
