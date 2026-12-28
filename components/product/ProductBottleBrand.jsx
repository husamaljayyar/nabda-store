const LABEL_POSITIONS = {
  "saffron-dusk": "left-1/2 top-[67%]",
  "velvet-saffron": "left-1/2 top-[60%]",
};

// Keep the brand mark on the photographed bottle label, not as a floating card badge.
export default function ProductBottleBrand({ slug }) {
  const position = LABEL_POSITIONS[slug];
  if (!position) return null;

  return (
    <span
      aria-hidden="true"
      className={
        "pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 " +
        "whitespace-nowrap font-display text-[9px] font-medium leading-none " +
        "tracking-[0.025em] text-[#35271d] " +
        position
      }
    >
      Nabda
    </span>
  );
}
