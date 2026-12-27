"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

export default function ProductGallery({ src, alt, name }) {
  const [zoomOpen, setZoomOpen] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (zoomOpen && !dialog.open) dialog.showModal();
    if (!zoomOpen && dialog.open) dialog.close();
  }, [zoomOpen]);

  return (
    <div className="min-w-0">
      <button
        type="button"
        onClick={() => setZoomOpen(true)}
        aria-label={`Enlarge photo of ${name}`}
        className="group relative block aspect-[4/5] w-full overflow-hidden rounded-[1rem] border border-line/70 bg-[#e9e1d5] text-start shadow-[0_10px_30px_rgb(27_29_24/0.06)] focus-visible:outline-offset-4"
      >
        <Image
          src={src}
          alt={alt}
          fill
          preload
          sizes="(min-width: 1280px) 600px, (min-width: 768px) 48vw, 100vw"
          className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
        />
        <span className="absolute bottom-4 end-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-ink/10 bg-paper/95 px-4 text-[12px] font-semibold text-ink shadow-md">
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
            <circle cx="10.8" cy="10.8" r="6.5" />
            <path d="m16 16 4 4M10.8 7.8v6M7.8 10.8h6" />
          </svg>
          Enlarge photo
        </span>
      </button>

      <div className="mt-3 flex items-center justify-between text-[12px] text-muted">
        <span>01 / 01 · Main view</span>
        <span>Tap the photo to zoom</span>
      </div>

      <dialog
        ref={dialogRef}
        aria-label={`${name} product photo`}
        onCancel={(event) => {
          event.preventDefault();
          setZoomOpen(false);
        }}
        onClose={() => setZoomOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setZoomOpen(false);
        }}
        className="fixed inset-0 m-0 h-dvh w-screen max-h-none max-w-none border-0 bg-transparent p-0 text-paper backdrop:bg-ink/95"
      >
        <div className="relative flex h-full w-full items-center justify-center bg-ink/95 p-4 sm:p-8">
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close enlarged photo"
            className="absolute end-4 top-4 z-10 grid size-11 place-items-center rounded-full border border-paper/30 bg-ink/70 text-paper transition hover:bg-paper hover:text-ink focus-visible:outline-offset-4"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
          <div className="relative h-[min(84vh,1000px)] w-[min(92vw,800px)] overflow-hidden rounded-lg bg-[#e9e1d5]">
            <Image
              src={src}
              alt={alt}
              fill
              sizes="(min-width: 1024px) 800px, 92vw"
              className="object-contain"
            />
          </div>
        </div>
      </dialog>
    </div>
  );
}
