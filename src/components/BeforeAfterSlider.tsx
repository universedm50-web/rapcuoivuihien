"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { MoveHorizontal } from "lucide-react";
import { EditorialMedia } from "./EditorialMedia";
import type { BeforeAfterPair } from "@/lib/types";

export function BeforeAfterSlider({
  pair,
  darkTheme = false,
}: {
  pair: BeforeAfterPair;
  darkTheme?: boolean;
}) {
  const [position, setPosition] = useState(52);
  const draggingRef = useRef(false);
  const userInteractedRef = useRef(false);
  const hasPeekedRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.45 });

  // Auto-Peek Hint: gracefully nudges slider (52% -> 68% -> 34% -> 52%) once scrolled into view
  useEffect(() => {
    if (!isInView || hasPeekedRef.current || userInteractedRef.current) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    hasPeekedRef.current = true;
    const DURATION = 1350;
    const startTime = performance.now() + 260;
    let rafId = 0;

    const tick = (now: number) => {
      if (userInteractedRef.current || draggingRef.current) return;
      if (now < startTime) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      const p = Math.min(1, (now - startTime) / DURATION);
      // Smooth sine wave: +16% right, then -18% left, then settle back to 52%
      const offset = Math.sin(p * Math.PI * 2) * (1 - p * 0.25) * 16;
      setPosition(52 + offset);
      if (p < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setPosition(52);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isInView]);

  const updateFromClientX = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(2, Math.min(98, pct)));
  }, []);

  useEffect(() => {
    const handleWindowMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      e.preventDefault();
      updateFromClientX(e.clientX);
    };

    const handleWindowUp = () => {
      draggingRef.current = false;
    };

    window.addEventListener("pointermove", handleWindowMove, { passive: false });
    window.addEventListener("pointerup", handleWindowUp);
    window.addEventListener("pointercancel", handleWindowUp);

    return () => {
      window.removeEventListener("pointermove", handleWindowMove);
      window.removeEventListener("pointerup", handleWindowUp);
      window.removeEventListener("pointercancel", handleWindowUp);
    };
  }, [updateFromClientX]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    userInteractedRef.current = true;
    draggingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture isn't supported
    }
    updateFromClientX(e.clientX);
  };

  return (
    <div className="space-y-4">
      <div
        ref={containerRef}
        data-cursor="drag"
        onPointerDown={handlePointerDown}
        onDragStart={(e) => e.preventDefault()}
        role="slider"
        tabIndex={0}
        aria-label={`So sánh Trước và Sau: ${pair.title}`}
        aria-valuemin={2}
        aria-valuemax={98}
        aria-valuenow={Math.round(position)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setPosition((p) => Math.max(2, p - 5));
          if (e.key === "ArrowRight") setPosition((p) => Math.min(98, p + 5));
        }}
        className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#C59B6D]/45 select-none touch-none cursor-ew-resize shadow-lg"
      >
        {/* AFTER Layer (Full width base — pointer-events-none prevents native browser image drag hijacking) */}
        <div className="pointer-events-none select-none absolute inset-0">
          <EditorialMedia
            imageUrl={pair.afterImageUrl}
            alt={pair.afterLabel}
            variant={pair.space === "night" ? "night-stage" : "after-tent"}
            space={pair.space}
            code={pair.code}
            caption={pair.afterLabel}
            showWatermark
            className="h-full w-full"
          />
        </div>

        {/* BEFORE Layer (Clipped from right using clip-path for crisp 0-distortion comparison) */}
        <div
          className="pointer-events-none select-none absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <EditorialMedia
            imageUrl={pair.beforeImageUrl}
            alt={pair.beforeLabel}
            variant="before-yard"
            space="day"
            caption={pair.beforeLabel}
            showWatermark={false}
            className="h-full w-full"
          />
        </div>

        {/* Floating Before / After Glassmorphic Labels */}
        <div className="pointer-events-none absolute top-4 left-4 z-20 rounded-full bg-[#3A322F]/75 backdrop-blur-md border border-[#FAF7F2]/25 px-3.5 py-1.5 text-[11px] font-medium tracking-wider uppercase text-[#FAF7F2]">
          Trước thi công
        </div>
        <div className="pointer-events-none absolute top-4 right-4 z-20 rounded-full bg-[#C59B6D]/90 backdrop-blur-md border border-[#FAF7F2]/40 px-3.5 py-1.5 text-[11px] font-medium tracking-wider uppercase text-[#FAF7F2]">
          Sau — Vui Hiền
        </div>

        {/* Vertical Champagne Divider Line & Handle */}
        <div
          className="pointer-events-none absolute top-0 bottom-0 z-30 w-[2px] bg-[#FAF7F2] shadow-[0_0_16px_rgba(197,155,109,0.9)]"
          style={{ left: `${position}%`, transform: "translateX(-50%)" }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#C59B6D] bg-[#FAF7F2]/95 text-[#3A322F] shadow-xl">
            <MoveHorizontal className="h-5 w-5 text-[#C59B6D]" strokeWidth={1.6} />
          </div>
        </div>

        {/* Bottom hint */}
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-20 hidden sm:inline-flex items-center gap-2 rounded-full bg-[#292321]/70 backdrop-blur-md px-4 py-1 text-[11px] tracking-wide text-[#FAF7F2]/90">
          Kéo sang trái / phải để so sánh trực tiếp
        </div>
      </div>

      {/* Caption strip */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-1">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#C59B6D]">
            <span>{pair.code}</span>
            <span>•</span>
            <span>{pair.setupDuration}</span>
          </div>
          <h4
            className={`mt-1 font-display text-xl sm:text-2xl ${
              darkTheme ? "text-[#FAF7F2]" : "text-[#3A322F]"
            }`}
          >
            {pair.title}
          </h4>
          <p
            className={`mt-1.5 text-sm leading-relaxed max-w-2xl ${
              darkTheme ? "text-[#FAF7F2]/75" : "text-[#6E635E]"
            }`}
          >
            {pair.description}
          </p>
        </div>
        <div
          className={`shrink-0 rounded-xl border px-4 py-2.5 text-xs ${
            darkTheme
              ? "border-[#C59B6D]/35 bg-[#292321]/70 text-[#FAF7F2]/85"
              : "border-[#C59B6D]/35 bg-[#FAF7F2] text-[#3A322F]"
          }`}
        >
          <div className="font-medium text-[#C59B6D]">{pair.location}</div>
          <div className="mt-0.5 opacity-80">{pair.areaSpec}</div>
        </div>
      </div>
    </div>
  );
}
