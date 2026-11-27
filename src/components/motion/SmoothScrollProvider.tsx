"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface SmoothScrollContextValue {
  scrollToTarget: (target: string | number | HTMLElement, offset?: number) => void;
  isTouchDevice: boolean;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollToTarget: () => {},
  isTouchDevice: false,
});

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const pathname = usePathname();

  // Detect coarse pointer / mobile devices to disable desktop-only Hover Preview & Magnetic effects
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setIsTouchDevice(!mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    // Disable Lenis on /admin so native dashboard scrolling stays snappy
    if (pathname?.startsWith("/admin")) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.12,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    });

    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [pathname]);

  // Refresh ScrollTrigger on route changes and handle hash scrolling smoothly
  useEffect(() => {
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
      if (window.location.hash) {
        const el = document.querySelector(window.location.hash);
        if (el) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(el as HTMLElement, { offset: -88, duration: 1.1 });
          } else {
            el.scrollIntoView({ behavior: "smooth" });
          }
        }
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [pathname]);

  const scrollToTarget = useCallback((target: string | number | HTMLElement, offset = -88) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset, duration: 1.15 });
      return;
    }
    if (typeof target === "string") {
      const el = document.querySelector(target);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } else if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "smooth" });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  return (
    <SmoothScrollContext.Provider value={{ scrollToTarget, isTouchDevice }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}
