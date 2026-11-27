"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

const SESSION_KEY = "vh_split_curtain_seen";
const EXPO_IN_OUT: [number, number, number, number] = [0.76, 0, 0.24, 1];

export function SplitCurtainIntro() {
  const pathname = usePathname();
  // Start in "hold" (closed curtains) immediately on first paint — 0ms delay!
  // Inline script in layout.tsx sets data-vh-intro="done" before paint if already seen or on /admin.
  const [phase, setPhase] = useState<"hold" | "opening" | "done">(() => {
    if (pathname?.startsWith("/admin")) return "done";
    return "hold";
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (
      pathname?.startsWith("/admin") ||
      document.documentElement.getAttribute("data-vh-intro") === "done" ||
      sessionStorage.getItem(SESSION_KEY) === "1" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      document.documentElement.setAttribute("data-vh-intro", "done");
      setPhase("done");
      return;
    }

    sessionStorage.setItem(SESSION_KEY, "1");
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Crisp, immediate cinematic pacing: brief 0.65s brand showcase -> 0.85s Expo.inOut curtain split
    const openTimer = window.setTimeout(() => {
      setPhase("opening");
    }, 650);

    const doneTimer = window.setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      document.documentElement.setAttribute("data-vh-intro", "done");
      setPhase("done");
    }, 1580);

    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(doneTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [pathname]);

  if (phase === "done") return null;

  const isOpening = phase === "opening";

  return (
    <div
      id="vh-split-curtain"
      className={`fixed inset-0 z-[200] overflow-hidden ${
        isOpening ? "pointer-events-none" : "pointer-events-auto"
      }`}
      aria-hidden="true"
    >
      {/* LEFT CURTAIN PANEL (#3A322F with Champagne Gold inner seam) */}
      <motion.div
        initial={false}
        animate={{ x: isOpening ? "-100%" : "0%" }}
        transition={{ duration: 0.88, ease: EXPO_IN_OUT }}
        className="absolute inset-y-0 left-0 w-1/2 bg-[#3A322F] shadow-[20px_0_60px_rgba(0,0,0,0.45)]"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_right_center,rgba(197,155,109,0.18)_0%,transparent_68%)]" />
        <div className="absolute inset-y-0 right-0 w-[1px] bg-gradient-to-b from-transparent via-[#C59B6D] to-transparent opacity-95" />
      </motion.div>

      {/* RIGHT CURTAIN PANEL (#3A322F with Champagne Gold inner seam) */}
      <motion.div
        initial={false}
        animate={{ x: isOpening ? "100%" : "0%" }}
        transition={{ duration: 0.88, ease: EXPO_IN_OUT }}
        className="absolute inset-y-0 right-0 w-1/2 bg-[#3A322F] shadow-[-20px_0_60px_rgba(0,0,0,0.45)]"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_left_center,rgba(197,155,109,0.18)_0%,transparent_68%)]" />
        <div className="absolute inset-y-0 left-0 w-[1px] bg-gradient-to-b from-transparent via-[#C59B6D] to-transparent opacity-95" />
      </motion.div>

      {/* CENTER BRAND WELCOME EMBLEM (Visible immediately at 0ms, fades smoothly as curtains part) */}
      <motion.div
        initial={false}
        animate={
          isOpening
            ? { opacity: 0, scale: 1.05, y: -8 }
            : { opacity: 1, scale: 1, y: 0 }
        }
        transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/icon-vh-dark.png"
          alt="Vui Hiền Monogram"
          fetchPriority="high"
          className="h-24 w-24 sm:h-28 sm:w-28 object-contain drop-shadow-[0_8px_24px_rgba(197,155,109,0.32)]"
        />

        <div className="mt-5 h-[1px] w-28 sm:w-36 bg-gradient-to-r from-transparent via-[#C59B6D] to-transparent" />

        <p className="mt-4 font-display text-xl sm:text-2xl tracking-[0.06em] text-[#FAF7F2]">
          Vui Hiền
        </p>
        <p className="mt-1 font-editorial italic text-lg sm:text-xl text-[#DFC29D]">
          Trọn Vẹn Ngày Hạnh Phúc
        </p>
      </motion.div>
    </div>
  );
}
