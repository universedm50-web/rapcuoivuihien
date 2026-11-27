"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

const SESSION_KEY = "vh_split_curtain_seen";
const EXPO_IN_OUT: [number, number, number, number] = [0.76, 0, 0.24, 1];

export function SplitCurtainIntro() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<"hidden" | "hold" | "opening" | "done">("hidden");

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Never show intro on Admin CMS
    if (pathname?.startsWith("/admin")) {
      setPhase("done");
      return;
    }

    // Respect user reduced-motion preference
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("done");
      return;
    }

    // Play only once per browser session
    if (sessionStorage.getItem(SESSION_KEY) === "1") {
      setPhase("done");
      return;
    }

    sessionStorage.setItem(SESSION_KEY, "1");
    setPhase("hold");

    // Lock body scroll briefly while curtains present the brand
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Start splitting curtains left & right at ~0.95s
    const openTimer = window.setTimeout(() => {
      setPhase("opening");
    }, 950);

    // Unmount cleanly after ~1.85s total
    const doneTimer = window.setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      setPhase("done");
    }, 1880);

    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(doneTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [pathname]);

  if (phase === "hidden" || phase === "done") return null;

  const isOpening = phase === "opening";

  return (
    <AnimatePresence>
      <div
        className={`fixed inset-0 z-[200] overflow-hidden ${
          isOpening ? "pointer-events-none" : "pointer-events-auto"
        }`}
        aria-hidden="true"
      >
        {/* LEFT CURTAIN PANEL (#3A322F with Champagne Gold inner edge) */}
        <motion.div
          initial={{ x: "0%" }}
          animate={{ x: isOpening ? "-100%" : "0%" }}
          transition={{ duration: 0.92, ease: EXPO_IN_OUT }}
          className="absolute inset-y-0 left-0 w-1/2 bg-[#3A322F] shadow-[20px_0_60px_rgba(0,0,0,0.45)]"
        >
          {/* Subtle warm champagne drape lighting */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_right_center,rgba(197,155,109,0.16)_0%,transparent_68%)]" />
          {/* Champagne gold inner edge seam */}
          <div className="absolute inset-y-0 right-0 w-[1px] bg-gradient-to-b from-transparent via-[#C59B6D] to-transparent opacity-90" />
        </motion.div>

        {/* RIGHT CURTAIN PANEL (#3A322F with Champagne Gold inner edge) */}
        <motion.div
          initial={{ x: "0%" }}
          animate={{ x: isOpening ? "100%" : "0%" }}
          transition={{ duration: 0.92, ease: EXPO_IN_OUT }}
          className="absolute inset-y-0 right-0 w-1/2 bg-[#3A322F] shadow-[-20px_0_60px_rgba(0,0,0,0.45)]"
        >
          {/* Subtle warm champagne drape lighting */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_left_center,rgba(197,155,109,0.16)_0%,transparent_68%)]" />
          {/* Champagne gold inner edge seam */}
          <div className="absolute inset-y-0 left-0 w-[1px] bg-gradient-to-b from-transparent via-[#C59B6D] to-transparent opacity-90" />
        </motion.div>

        {/* CENTER BRAND WELCOME EMBLEM (Fades gracefully just as curtains part) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 10 }}
          animate={
            isOpening
              ? { opacity: 0, scale: 1.04, y: -8 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{
            duration: isOpening ? 0.38 : 0.65,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center"
        >
          {/* VH Monogram */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/icon-vh-dark.png"
            alt="Vui Hiền Monogram"
            className="h-24 w-24 sm:h-28 sm:w-28 object-contain drop-shadow-[0_8px_24px_rgba(197,155,109,0.3)]"
          />

          {/* Thin Champagne Gold Divider drawing outward */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.72, delay: 0.12, ease: EXPO_IN_OUT }}
            className="mt-5 h-[1px] w-28 sm:w-36 origin-center bg-gradient-to-r from-transparent via-[#C59B6D] to-transparent"
          />

          {/* Brand Welcome Copy */}
          <p className="mt-4 font-display text-xl sm:text-2xl tracking-[0.06em] text-[#FAF7F2]">
            Vui Hiền
          </p>
          <p className="mt-1 font-editorial italic text-lg sm:text-xl text-[#DFC29D]">
            Trọn Vẹn Ngày Hạnh Phúc
          </p>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
