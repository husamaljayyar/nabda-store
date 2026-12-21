"use client";
// AR: خط النبض كخيط للصفحة: شريط رفيع أعلى الشاشة يمتد بقدر التمرير. نغيّر transform مباشرة عبر ref بدل useState،
//     فلا يُعاد رسم أي مكوّن أثناء التمرير. requestAnimationFrame يجمع الأحداث في تحديث واحد لكل إطار.
// EN: The pulse line as the page's thread: a thin bar at the top of the screen that grows with scroll. We set transform directly via a ref
//     instead of useState, so no component re-renders while scrolling. requestAnimationFrame batches events into one update per frame.
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export default function ScrollPulse() {
  const bar = useRef(null);
  const pathname = usePathname(); // AR: عند تغيّر الصفحة نعيد الحساب لأن الطول يتغير / EN: recompute on navigation because the page height changes

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]">
      <div ref={bar} className="h-full origin-left bg-pulse" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}
