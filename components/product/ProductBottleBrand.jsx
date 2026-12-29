const LABEL_POSITIONS = {
  "saffron-dusk": "left-1/2 top-[53%]",
  "velvet-saffron": "left-1/2 top-[55%]",
};

// A discreet paper-label treatment keeps the Nabda wordmark legible on the bottle itself.
export default function ProductBottleBrand({ slug }) {
  const position = LABEL_POSITIONS[slug];
  if (!position) return null;

  return (
    <span
      aria-hidden="true"
      className={
        "pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 " +
        "min-w-[3.9rem] rounded-[2px] border border-[#8d765d]/45 " +
        "bg-[#eee5d6]/90 px-2 py-1 text-center font-display text-[10px] " +
        "font-semibold uppercase leading-none tracking-[0.14em] text-[#35271d] " +
        "shadow-[0_1px_5px_rgb(40_29_20/0.16)] " +
        position
      }
    >
      NABDA
    </span>
  );
}
