"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, useInView, useMotionValue, useScroll, useSpring } from "framer-motion";
import { useSmoothScroll } from "./SmoothScrollProvider";

/**
 * 1. Scroll Progress Hairline — ultra-thin 2px Champagne Gold progress line
 * hugging the bottom edge of the fixed Header.
 */
export function ScrollProgressHairline() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-[#C59B6D] via-[#DFC29D] to-[#C59B6D]"
    />
  );
}

/**
 * 2. Custom Luxury Cursor (Desktop-only, automatically disabled on touch devices & /admin).
 * Smooth Champagne Gold ring that transforms into "XEM" on gallery/lookbook images
 * and "KÉO" on the Before/After comparison slider.
 */
export function CustomLuxuryCursor() {
  const pathname = usePathname();
  const { isTouchDevice } = useSmoothScroll();
  const [visible, setVisible] = useState(false);
  const [cursorMode, setCursorMode] = useState<"default" | "pointer" | "view" | "drag">("default");

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const ringX = useSpring(rawX, { stiffness: 320, damping: 28, mass: 0.45 });
  const ringY = useSpring(rawY, { stiffness: 320, damping: 28, mass: 0.45 });

  useEffect(() => {
    if (isTouchDevice || pathname?.startsWith("/admin")) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const handleMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      if (!visible) setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const customEl = target.closest("[data-cursor]") as HTMLElement | null;
      if (customEl) {
        const mode = customEl.getAttribute("data-cursor");
        if (mode === "view") {
          setCursorMode("view");
          return;
        }
        if (mode === "drag") {
          setCursorMode("drag");
          return;
        }
      }

      if (target.closest("a, button, [role='button'], input, select, textarea, label")) {
        setCursorMode("pointer");
      } else {
        setCursorMode("default");
      }
    };

    const handleLeave = () => setVisible(false);

    window.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [isTouchDevice, pathname, rawX, rawY, visible]);

  if (isTouchDevice || pathname?.startsWith("/admin") || !visible) return null;

  const isPill = cursorMode === "view" || cursorMode === "drag";

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x: ringX,
        y: ringY,
      }}
      className="pointer-events-none fixed top-0 left-0 z-[180] hidden lg:block -translate-x-1/2 -translate-y-1/2"
    >
      <motion.div
        animate={{
          width: isPill ? 68 : cursorMode === "pointer" ? 44 : 30,
          height: isPill ? 68 : cursorMode === "pointer" ? 44 : 30,
          backgroundColor: isPill
            ? "rgba(197, 155, 109, 0.92)"
            : cursorMode === "pointer"
            ? "rgba(197, 155, 109, 0.14)"
            : "rgba(197, 155, 109, 0)",
          borderColor: isPill ? "rgba(250, 247, 242, 0.85)" : "rgba(197, 155, 109, 0.85)",
        }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="flex items-center justify-center rounded-full border backdrop-blur-[2px] shadow-sm"
      >
        {isPill ? (
          <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#FAF7F2]">
            {cursorMode === "drag" ? "KÉO" : "XEM"}
          </span>
        ) : (
          <span
            className={`h-1.5 w-1.5 rounded-full bg-[#C59B6D] transition-opacity duration-200 ${
              cursorMode === "pointer" ? "opacity-40" : "opacity-95"
            }`}
          />
        )}
      </motion.div>
    </motion.div>
  );
}

/**
 * 3. Infinite Editorial Marquee — serene luxury magazine ticker ribbon
 * running smoothly on GPU with zero JS overhead, pausing gracefully on hover.
 */
const MARQUEE_ITEMS = [
  "RẠP CƯỚI VOAN CAO CẤP",
  "CỔNG HOA THIẾT KẾ ĐỘC BẢN",
  "BÀN GHẾ TIFFANY CHAMPAGNE",
  "LỄ GIA TIÊN & ĐÁM HỎI TRỌN GÓI",
  "ÂM THANH LINE-ARRAY & ÁNH SÁNG 3200K",
  "PHÁO SÁNG ĐIỆN & KHÓI LẠNH SÂN KHẤU",
  "SINH NHẬT & SỰ KIỆN GIA ĐÌNH",
];

export function EditorialMarquee() {
  const repeated = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div
      aria-label="Hạng mục tiêu biểu Vui Hiền"
      className="relative overflow-hidden border-y border-[#C59B6D]/35 bg-[#3A322F] py-3.5 text-[#FAF7F2] select-none"
    >
      <div className="editorial-marquee-track flex w-max items-center">
        {repeated.map((label, idx) => (
          <div key={`${label}-${idx}`} className="flex items-center shrink-0">
            <span className="px-6 font-editorial italic text-base sm:text-lg tracking-[0.12em] text-[#FAF7F2]/90">
              {label}
            </span>
            <span className="text-xs text-[#C59B6D]" aria-hidden="true">
              ✦
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 4. Animated Number Counter — smoothly rolls up key trust metrics (e.g. 10+, 500+, 100%)
 * once scrolled into view.
 */
export function AnimatedCounter({
  target,
  suffix = "",
  duration = 1400,
  className = "",
}: {
  target: number;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [display, setDisplay] = useState(target);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!inView || hasAnimatedRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(target);
      return;
    }

    hasAnimatedRef.current = true;
    const startTime = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      // Smooth ease-out quart
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplay(Math.max(1, Math.round(eased * target)));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setDisplay(target);
      }
    };

    setDisplay(0);
    rafId = window.requestAnimationFrame(step);

    return () => window.cancelAnimationFrame(rafId);
  }, [inView, target, duration]);

  return (
    <span ref={ref} className={className}>
      {display}
      {suffix}
    </span>
  );
}
