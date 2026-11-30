"use client";

import React, { useRef } from "react";
import { motion, useInView, useMotionValue, useSpring } from "framer-motion";
import { useSmoothScroll } from "./SmoothScrollProvider";

const LUXURY_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Split Text Reveal — reveals editorial headlines line-by-line or word-by-word
 * cleanly rising from an overflow-hidden baseline (0.6s – 1.0s, ease-out).
 */
export function SplitTextReveal({
  text,
  as = "h2",
  className = "",
  delay = 0,
  immediate = false,
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  delay?: number;
  immediate?: boolean;
}) {
  const words = text.split(" ");
  const Tag = as;
  const containerRef = useRef<HTMLHeadingElement>(null);
  const inView = useInView(containerRef, { once: true, amount: "some" });
  const shouldReveal = immediate || inView;

  return (
    <Tag ref={containerRef} className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em] mr-[0.26em] last:mr-0"
        >
          <motion.span
            className="inline-block"
            initial={{ y: "100%", opacity: 0 }}
            animate={shouldReveal ? { y: "0%", opacity: 1 } : { y: "100%", opacity: 0 }}
            transition={{
              duration: 0.72,
              delay: delay + idx * 0.035,
              ease: LUXURY_EASE,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * Curtain Reveal — Editorial image reveal lifting a soft curtain clip-path
 * while gracefully settling zoom from 1.08 → 1.0 (1.0s ease-out).
 */
export function CurtainReveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={`relative overflow-hidden ${className}`}
      initial={{ clipPath: "inset(10% 0% 10% 0%)", opacity: 0.35 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.95, delay, ease: LUXURY_EASE }}
    >
      <motion.div
        className="h-full w-full"
        initial={{ scale: 1.08 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1.15, delay, ease: LUXURY_EASE }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/**
 * Magnetic Shimmer Button — Champagne Gold shimmer CTA with subtle magnetic cursor pull.
 * Automatically disables magnetic physics on mobile/touch screens for smooth performance.
 */
export function MagneticButton({
  children,
  className = "",
  variant = "shimmer",
  onClick,
  type = "button",
  disabled = false,
  ariaLabel,
}: {
  children: React.ReactNode;
  className?: string;
  variant?: "shimmer" | "outline" | "dark";
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  ariaLabel?: string;
}) {
  const { isTouchDevice } = useSmoothScroll();
  const ref = useRef<HTMLButtonElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 260, damping: 18, mass: 0.35 });
  const springY = useSpring(rawY, { stiffness: 260, damping: 18, mass: 0.35 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isTouchDevice || disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    rawX.set(relX * 0.16);
    rawY.set(relY * 0.22);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const variantClasses =
    variant === "shimmer"
      ? "btn-shimmer border border-[#DFC29D]/50 shadow-sm"
      : variant === "dark"
      ? "bg-[#3A322F] text-[#FAF7F2] border border-[#C59B6D]/50 hover:bg-[#292321] transition-colors duration-400"
      : "bg-transparent border border-[#C59B6D] text-[#FAF7F2] hover:bg-[#C59B6D]/15 transition-colors duration-400";

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={isTouchDevice ? undefined : { x: springX, y: springY }}
      whileTap={{ scale: 0.97 }}
      className={`inline-flex items-center justify-center gap-2.5 rounded-full px-6 py-3.5 text-sm font-medium tracking-wide cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${variantClasses} ${className}`}
    >
      {children}
    </motion.button>
  );
}
