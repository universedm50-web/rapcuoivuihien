"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

const SESSION_KEY = "vh_split_curtain_seen";
const EXPO_IN_OUT: [number, number, number, number] = [0.76, 0, 0.24, 1];

/**
 * Computes exact parametric heart points so the VH logo flight path
 * and the glowing Champagne Gold SVG heart trail match pixel-for-pixel.
 */
function buildHeartGeometry(scale = 5.8, steps = 48) {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const rawX = 16 * Math.pow(Math.sin(t), 3);
    const rawY = -(
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t)
    );
    // Offset Y slightly so heart center sits at (0, 0)
    pts.push({
      x: Number((rawX * scale).toFixed(2)),
      y: Number(((rawY - 2.2) * scale).toFixed(2)),
    });
  }

  // SVG path centered in a 260x240 viewBox (center = 130, 120)
  const cx = 130;
  const cy = 120;
  const pathD = pts
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${(cx + p.x).toFixed(1)} ${(cy + p.y).toFixed(1)}`)
    .join(" ") + " Z";

  // Append final settle point at exact center (0, 0) inside the completed heart
  const xFrames = [...pts.map((p) => p.x), 0];
  const yFrames = [...pts.map((p) => p.y), 0];
  const scaleFrames = [
    ...pts.map((_, idx) => (idx === 0 ? 0.72 : 0.78)),
    1.04,
  ];

  // Sparkle dots along the heart perimeter
  const sparkles = [6, 12, 18, 24, 30, 36, 42].map((i) => ({
    x: cx + pts[i].x,
    y: cy + pts[i].y,
    delay: (i / steps) * 1.15,
  }));

  return { pathD, xFrames, yFrames, scaleFrames, sparkles };
}

export function SplitCurtainIntro() {
  const pathname = usePathname();
  // Start closed at 0ms for instant first-paint display (no delay/flash)
  const [phase, setPhase] = useState<"flying" | "lifting" | "done">(() => {
    if (pathname?.startsWith("/admin")) return "done";
    return "flying";
  });

  const heart = useMemo(() => buildHeartGeometry(5.6, 48), []);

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

    // 1.55s: Logo completes heart flight + brief romantic glow -> Curtain lifts UP
    const liftTimer = window.setTimeout(() => {
      setPhase("lifting");
    }, 1580);

    // 2.52s: Curtain completely lifted -> clean unmount
    const doneTimer = window.setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      document.documentElement.setAttribute("data-vh-intro", "done");
      setPhase("done");
    }, 2520);

    return () => {
      window.clearTimeout(liftTimer);
      window.clearTimeout(doneTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [pathname]);

  if (phase === "done") return null;

  const isLifting = phase === "lifting";

  return (
    <motion.div
      id="vh-split-curtain"
      initial={false}
      animate={{ y: isLifting ? "-104%" : "0%" }}
      transition={{ duration: 0.92, ease: EXPO_IN_OUT }}
      className={`fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden bg-[#3A322F] shadow-[0_24px_80px_rgba(0,0,0,0.55)] ${
        isLifting ? "pointer-events-none" : "pointer-events-auto"
      }`}
      aria-hidden="true"
    >
      {/* Warm luxury candlelight ambient backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(197,155,109,0.22)_0%,rgba(216,167,167,0.08)_36%,transparent_72%)]" />

      {/* Subtle silk vertical curtain folds texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(250,247,242,0.06) 0px, transparent 28px, rgba(0,0,0,0.18) 64px, transparent 96px)",
        }}
      />

      {/* Luminous Champagne Gold Bottom Hem of the Curtain */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-transparent via-[#DFC29D] to-transparent opacity-90" />

      {/* Heart Flight Stage */}
      <motion.div
        animate={isLifting ? { opacity: 0, y: -24 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex flex-col items-center justify-center px-6 text-center"
      >
        <div className="relative flex h-[240px] w-[260px] items-center justify-center">
          {/* Glowing Champagne & Blush Heart Trail drawn as logo flies */}
          <svg
            viewBox="0 0 260 240"
            className="absolute inset-0 h-full w-full overflow-visible"
            fill="none"
          >
            <defs>
              <linearGradient id="vh-heart-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#DFC29D" />
                <stop offset="50%" stopColor="#D8A7A7" />
                <stop offset="100%" stopColor="#C59B6D" />
              </linearGradient>
              <filter id="vh-heart-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Soft faint guide silhouette */}
            <path
              d={heart.pathD}
              stroke="#C59B6D"
              strokeOpacity="0.16"
              strokeWidth="1"
            />

            {/* Animated glowing heart stroke following the VH logo */}
            <motion.path
              d={heart.pathD}
              stroke="url(#vh-heart-grad)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#vh-heart-glow)"
              initial={{ pathLength: 0, opacity: 0.6 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.18, ease: "easeInOut" }}
            />

            {/* Delicate champagne sparkles blooming along the heart */}
            {heart.sparkles.map((sp, i) => (
              <motion.circle
                key={i}
                cx={sp.x}
                cy={sp.y}
                r={i % 2 === 0 ? 2.4 : 1.7}
                fill="#FAF7F2"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: [0, 1, 0.55], scale: [0, 1.4, 1] }}
                transition={{ duration: 0.5, delay: sp.delay }}
              />
            ))}
          </svg>

          {/* VH Monogram Logo flying along the exact heart curve & landing in center */}
          <motion.div
            initial={{ x: heart.xFrames[0], y: heart.yFrames[0], scale: 0.75 }}
            animate={{
              x: heart.xFrames,
              y: heart.yFrames,
              scale: heart.scaleFrames,
            }}
            transition={{
              duration: 1.38,
              ease: "easeInOut",
            }}
            className="relative z-10 flex items-center justify-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/icon-vh-dark.png"
              alt="Vui Hiền Monogram"
              fetchPriority="high"
              className="h-20 w-20 sm:h-24 sm:w-24 object-contain drop-shadow-[0_0_22px_rgba(223,194,157,0.65)]"
            />
          </motion.div>
        </div>

        {/* Brand Welcome Text */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="mt-2"
        >
          <p className="font-display text-xl sm:text-2xl tracking-[0.08em] text-[#FAF7F2]">
            Vui Hiền
          </p>
          <p className="mt-1 font-editorial italic text-lg sm:text-xl text-[#DFC29D]">
            Trọn Vẹn Ngày Hạnh Phúc
          </p>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
