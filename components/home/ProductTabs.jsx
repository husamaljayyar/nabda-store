"use client";

import { useId, useState } from "react";
import Link from "next/link";
import HomeProductCard from "@/components/home/HomeProductCard";

export default function ProductTabs({ title, tabs }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const idPrefix = useId();
  const tab = tabs.find((item) => item.id === active) ?? tabs[0];

  function handleTabKeyDown(event, currentIndex) {
    let nextIndex;

    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
    if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = tabs.length - 1;

    if (nextIndex === undefined) return;

    event.preventDefault();
    const nextTab = tabs[nextIndex];
    setActive(nextTab.id);
    document.getElementById(idPrefix + "-tab-" + nextTab.id)?.focus();
  }

  return (
    <section className="home-featured-band"><div className="wrap py-14 text-ink md:py-[4.5rem]">
      <div className="home-section-heading flex flex-col gap-5 border-b border-line/80 pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="home-section-eyebrow mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-pulse">
            THE NABDA EDIT
          </p>
          <h2 className="home-section-title font-display text-3xl font-normal leading-tight tracking-tight sm:text-4xl md:text-[2.8rem]">
            {title}
          </h2>
        </div>

        <div className="flex min-w-0 flex-col items-start gap-3 md:items-end">
          <div
            role="tablist"
            aria-label={title}
            className="flex max-w-full flex-wrap gap-2"
          >
            {tabs.map((item, index) => {
              const selected = item.id === tab.id;
              const tabId = idPrefix + "-tab-" + item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={tabId}
                  aria-selected={selected}
                  aria-controls={idPrefix + "-panel"}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(item.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={
                    "rounded-full border px-4 py-2 text-[11px] font-medium tracking-wide transition duration-200 focus-visible:outline-offset-2 " +
                    (selected
                      ? "border-ink bg-ink text-paper shadow-sm"
                      : "border-line bg-white/30 text-ink hover:border-ink hover:bg-white/70")
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <Link
            href={tab.href}
            className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-wide text-ink/75 underline decoration-line underline-offset-[5px] transition hover:text-pulse hover:decoration-pulse"
          >
            {tab.cta}
            <svg
              viewBox="0 0 24 24"
              className="size-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </Link>
        </div>
      </div>

      <div
        role="tabpanel"
        id={idPrefix + "-panel"}
        aria-labelledby={idPrefix + "-tab-" + tab.id}
        className="mt-7 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5 md:mt-9 lg:grid-cols-4 md:gap-x-6 md:gap-y-10"
      >
        {tab.products.length > 0 ? (
          tab.products.map((product) => (
            <HomeProductCard key={product.id} product={product} />
          ))
        ) : (
          <p className="col-span-full py-10 text-center text-sm text-muted">
            A new selection is being prepared. Please check back soon.
          </p>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {tab.label} products.
      </p>
      </div>
    </section>
  );
}
