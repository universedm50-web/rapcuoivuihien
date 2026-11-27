"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

const SESSION_KEY = "vh_split_curtain_seen";
const EXPO_IN_OUT: [number, number, number, number] = [0.76, 0, 0.24, 1];

/**
 * Generates an arc-length-parameterized heart curve so the VH logo glides
 * at a silky-smooth, constant velocity around every curve of the heart.
 */
function buildSmoothHeart(scale = 5.6, samples = 360) {
  const cx = 130;
  const cy = 120;

  // Dense raw parametric points
  const raw: { x: number; y: number; dist: number }[] = [];
  let totalDist = 0;

  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3) * scale;
    const y =
      (-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) -
        2.2) *
      scale;

    if (i > 0) {
      const dx = x - raw[i - 1].x;
      const dy = y - raw[i - 1].y;
      totalDist += Math.hypot(dx, dy);
    }
    raw.push({ x, y, dist: totalDist });
  }

  // Build crisp SVG path
  const pathD =
    raw
      .filter((_, idx) => idx % 3 === 0 || idx === raw.length - 1)
      .map((p, idx) => `${idx === 0 ? "M" : "L"} ${(cx + p.x).toFixed(1)} ${(cy + p.y).toFixed(1)}`)
      .join(" ") + " Z";

  // Helper to sample exact (x, y) at normalized arc-length progress u in [0, 1]
  const sampleAt = (u: number) => {
    const target = Math.max(0, Math.min(1, u)) * totalDist;
    let lo = 0;
    let hi = raw.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (raw[mid].dist < target) lo = mid + 1;
      else hi = mid;
    }
    const p1 = raw[Math.max(0, lo - 1)];
    const p2 = raw[lo];
    const span = p2.dist - p1.dist || 1;
    const f = Math.max(0, Math.min(1, (target - p1.dist) / span));
    return {
      x: p1.x + (p2.x - p1.x) * f,
      y: p1.y + (p2.y - p1.y) * f,
    };
  };

  const sparkles = [0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88].map((u) => {
    const p = sampleAt(u);
    return { x: cx + p.x, y: cy + p.y, u };
  });

  return { pathD, sampleAt, sparkles, startPoint: raw[0] };
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function SplitCurtainIntro() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<"flying" | "opening" | "done">(() => {
    if (pathname?.startsWith("/admin")) return "done";
    return "flying";
  });

  const heart = useMemo(() => buildSmoothHeart(5.6, 360), []);
  const logoRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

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

    // Prepare exact SVG stroke length for pixel-locked trail drawing
    const svgPath = pathRef.current;
    const totalLen = svgPath ? svgPath.getTotalLength() : 620;
    if (svgPath) {
      svgPath.style.strokeDasharray = `${totalLen}`;
      svgPath.style.strokeDashoffset = `${totalLen}`;
    }

    // Smooth, unhurried 60-120fps requestAnimationFrame timeline:
    // 0ms -> 2050ms: Silky constant-speed glide drawing the glowing heart
    // 2050ms -> 2520ms: Graceful settle into the heart center with subtle scale bloom
    // 2620ms -> 3600ms: Split curtains part left & right smoothly
    const FLIGHT_MS = 2050;
    const SETTLE_MS = 470;
    const OPEN_AT_MS = 2620;
    const DONE_AT_MS = 3650;

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const logoEl = logoRef.current;

      if (elapsed <= FLIGHT_MS) {
        const u = easeInOutSine(elapsed / FLIGHT_MS);
        const pt = heart.sampleAt(u);

        if (logoEl) {
          const gentleScale = 0.78 + 0.06 * Math.sin(u * Math.PI);
          logoEl.style.transform = `translate3d(${pt.x.toFixed(2)}px, ${pt.y.toFixed(2)}px, 0) scale(${gentleScale.toFixed(3)})`;
        }
        if (svgPath) {
          svgPath.style.strokeDashoffset = `${(totalLen * (1 - u)).toFixed(2)}`;
        }
        rafId = window.requestAnimationFrame(tick);
      } else if (elapsed <= FLIGHT_MS + SETTLE_MS) {
        const s = easeOutCubic((elapsed - FLIGHT_MS) / SETTLE_MS);
        const endPt = heart.sampleAt(1);
        const curX = endPt.x * (1 - s);
        const curY = endPt.y * (1 - s);
        const curScale = 0.78 + 0.26 * s;

        if (logoEl) {
          logoEl.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0) scale(${curScale.toFixed(3)})`;
        }
        if (svgPath) {
          svgPath.style.strokeDashoffset = "0";
        }
        rafId = window.requestAnimationFrame(tick);
      } else {
        if (logoEl) {
          logoEl.style.transform = "translate3d(0px, 0px, 0) scale(1.04)";
        }
        if (svgPath) {
          svgPath.style.strokeDashoffset = "0";
        }
      }
    };

    rafId = window.requestAnimationFrame(tick);

    const openTimer = window.setTimeout(() => {
      setPhase("opening");
    }, OPEN_AT_MS);

    const doneTimer = window.setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      document.documentElement.setAttribute("data-vh-intro", "done");
      setPhase("done");
    }, DONE_AT_MS);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(openTimer);
      window.clearTimeout(doneTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [pathname, heart]);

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
      {/* LEFT CURTAIN PANEL (#3A322F — splits smoothly to left) */}
      <motion.div
        initial={false}
        animate={{ x: isOpening ? "-100%" : "0%" }}
        transition={{ duration: 0.98, ease: EXPO_IN_OUT }}
        className="absolute inset-y-0 left-0 w-1/2 bg-[#3A322F] shadow-[20px_0_60px_rgba(0,0,0,0.45)]"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_right_center,rgba(197,155,109,0.18)_0%,transparent_68%)]" />
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(250,247,242,0.06) 0px, transparent 28px, rgba(0,0,0,0.18) 64px, transparent 96px)",
          }}
        />
        <div className="absolute inset-y-0 right-0 w-[1px] bg-gradient-to-b from-transparent via-[#C59B6D] to-transparent opacity-95" />
      </motion.div>

      {/* RIGHT CURTAIN PANEL (#3A322F — splits smoothly to right) */}
      <motion.div
        initial={false}
        animate={{ x: isOpening ? "100%" : "0%" }}
        transition={{ duration: 0.98, ease: EXPO_IN_OUT }}
        className="absolute inset-y-0 right-0 w-1/2 bg-[#3A322F] shadow-[-20px_0_60px_rgba(0,0,0,0.45)]"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_left_center,rgba(197,155,109,0.18)_0%,transparent_68%)]" />
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(250,247,242,0.06) 0px, transparent 28px, rgba(0,0,0,0.18) 64px, transparent 96px)",
          }}
        />
        <div className="absolute inset-y-0 left-0 w-[1px] bg-gradient-to-b from-transparent via-[#C59B6D] to-transparent opacity-95" />
      </motion.div>

      {/* CENTER HEART-FLIGHT STAGE (Fades gracefully right as curtains part left & right) */}
      <motion.div
        initial={false}
        animate={isOpening ? { opacity: 0, scale: 1.04 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center"
      >
        <div className="relative flex h-[240px] w-[260px] items-center justify-center">
          {/* Glowing Champagne Gold & Blush Pink Heart Trail */}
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
                <feGaussianBlur stdDeviation="3.4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Subtle champagne guide line */}
            <path d={heart.pathD} stroke="#C59B6D" strokeOpacity="0.14" strokeWidth="1" />

            {/* Pixel-locked animated glowing heart trail */}
            <path
              ref={pathRef}
              d={heart.pathD}
              stroke="url(#vh-heart-grad)"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#vh-heart-glow)"
            />

            {/* Delicate champagne sparkles blooming as the logo passes */}
            {heart.sparkles.map((sp, i) => (
              <motion.circle
                key={i}
                cx={sp.x}
                cy={sp.y}
                r={i % 2 === 0 ? 2.4 : 1.7}
                fill="#FAF7F2"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: [0, 1, 0.5], scale: [0, 1.45, 1] }}
                transition={{ duration: 0.65, delay: sp.u * 1.95 }}
              />
            ))}
          </svg>

          {/* VH Monogram Logo gliding smoothly at 60-120fps along the heart */}
          <div
            ref={logoRef}
            style={{
              transform: `translate3d(${heart.startPoint.x.toFixed(2)}px, ${heart.startPoint.y.toFixed(2)}px, 0) scale(0.78)`,
              willChange: "transform",
            }}
            className="relative z-10 flex items-center justify-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/icon-vh-dark.png"
              alt="Vui Hiền Monogram"
              fetchPriority="high"
              className="h-20 w-20 sm:h-24 sm:w-24 object-contain drop-shadow-[0_0_24px_rgba(223,194,157,0.7)]"
            />
          </div>
        </div>

        {/* Brand Welcome Text */}
        <div className="mt-2">
          <p className="font-display text-xl sm:text-2xl tracking-[0.08em] text-[#FAF7F2]">
            Vui Hiền
          </p>
          <p className="mt-1 font-editorial italic text-lg sm:text-xl text-[#DFC29D]">
            Trọn Vẹn Ngày Hạnh Phúc
          </p>
        </div>
      </motion.div>
    </div>
  );
}
