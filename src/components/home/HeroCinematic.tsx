"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, Phone, Sparkles } from "lucide-react";
import { useCms } from "@/context/CmsContext";
import { useSmoothScroll } from "../motion/SmoothScrollProvider";
import { MagneticButton, SplitTextReveal } from "../motion/MotionPrimitives";
import { AnimatedCounter } from "../motion/LuxuryEnhancements";

export function HeroCinematic() {
  const { cms } = useCms();
  const { scrollToTarget } = useSmoothScroll();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // Parallax: background drifts slower than foreground editorial typography
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.12]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[100svh] w-full items-center overflow-hidden bg-[#26201E] pt-24 pb-16 text-[#FAF7F2]"
    >
      {/* Full-bleed Parallax Media Layer (Video < 5MB / Image / Editorial Luxury Animated Stage) */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className="pointer-events-none absolute inset-0 z-0"
      >
        {cms.hero.mediaType === "video" && cms.hero.mediaUrl ? (
          <video
            src={cms.hero.mediaUrl}
            poster={cms.hero.posterUrl ?? undefined}
            autoPlay
            loop
            muted
            playsInline
            className="h-full w-full object-cover"
          />
        ) : cms.hero.mediaType === "image" && cms.hero.mediaUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cms.hero.mediaUrl}
            alt="Rạp Cưới Vui Hiền — Không gian sự kiện cao cấp"
            className="h-full w-full object-cover"
          />
        ) : (
          /* Art-Directed Editorial Luxury Animated Ambient Backdrop (until real Hero video/photo is uploaded via Admin CMS) */
          <div className="relative h-full w-full overflow-hidden bg-[radial-gradient(ellipse_at_72%_25%,#5A483D_0%,#3A322F_45%,#201B19_100%)]">
            {/* Soft sunset champagne light shafts */}
            <div className="animate-ambient absolute -top-24 right-[-10%] h-[560px] w-[560px] rounded-full bg-[#C59B6D]/22 blur-[120px]" />
            <div
              className="animate-ambient absolute bottom-[-15%] left-[-8%] h-[480px] w-[480px] rounded-full bg-[#D8A7A7]/16 blur-[110px]"
              style={{ animationDelay: "3s" }}
            />

            {/* Delicate architectural canopy & botanical line art */}
            <svg
              viewBox="0 0 1440 900"
              fill="none"
              className="absolute inset-0 h-full w-full opacity-25"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <path
                d="M-60 120 Q360 320 720 190 Q1080 320 1500 120"
                stroke="#DFC29D"
                strokeWidth="1.2"
              />
              <path
                d="M-60 165 Q360 365 720 230 Q1080 365 1500 165"
                stroke="#DFC29D"
                strokeWidth="0.7"
              />
              <path
                d="M960 880 L960 320 A220 220 0 0 1 1400 320 L1400 880"
                stroke="#C59B6D"
                strokeWidth="1"
              />
              <path
                d="M990 880 L990 335 A190 190 0 0 1 1370 335 L1370 880"
                stroke="#DFC29D"
                strokeWidth="0.5"
              />
              {[
                [240, 210],
                [520, 140],
                [820, 250],
                [1120, 175],
                [1280, 320],
                [1180, 520],
                [380, 680],
              ].map(([cx, cy], i) => (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r={i % 2 === 0 ? 2.5 : 1.5}
                  fill="#DFC29D"
                  opacity="0.7"
                />
              ))}
            </svg>

            {/* Large translucent VH emblem gracefully floating on right */}
            <div className="hidden lg:flex absolute right-[7%] top-1/2 -translate-y-1/2 flex-col items-center opacity-25">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/icon-vh-dark.png"
                alt=""
                className="h-[340px] w-[340px] object-contain"
              />
              <span className="mt-3 text-[10px] uppercase tracking-[0.35em] text-[#DFC29D]">
                Hỗ trợ Video Hero &lt; 5MB tại Admin CMS
              </span>
            </div>
          </div>
        )}

        {/* Cinematic Dark Luxury Scrim for effortless typography contrast while keeping real photos luminous */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#1F1A18]/78 via-[#2C2421]/45 to-[#1F1A18]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1F1A18]/72 via-transparent to-[#1F1A18]/28" />
      </motion.div>

      {/* Foreground Editorial Typography */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 pt-10"
      >
        <div className="max-w-3xl">
          {/* Light-on-dark Brand Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2.5 rounded-full border border-[#C59B6D]/50 bg-[#292321]/55 backdrop-blur-md px-4 py-1.5"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#DFC29D]" strokeWidth={1.6} />
            <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#DFC29D]">
              {cms.hero.eyebrow}
            </span>
          </motion.div>

          {/* Main H1 — Playfair Display + Split Text Reveal */}
          <SplitTextReveal
            text={cms.hero.headline}
            as="h1"
            immediate
            delay={0.12}
            className="mt-6 font-display text-4xl sm:text-5xl lg:text-[62px] font-medium leading-[1.12] tracking-[-0.01em] text-[#FAF7F2]"
          />

          {/* Poetic Cormorant Garamond Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 font-editorial italic text-xl sm:text-2xl leading-relaxed text-[#FAF7F2]/88 max-w-2xl"
          >
            {cms.hero.subheadline}
          </motion.p>

          {/* Dual Shimmer / Magnetic CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.62, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <Link href="/thu-vien" className="inline-block">
              <MagneticButton className="px-7 py-4 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em]">
                Khám phá Lookbook
                <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
              </MagneticButton>
            </Link>

            <Link href="/lien-he" className="inline-block">
              <MagneticButton
                variant="outline"
                className="px-7 py-4 text-xs sm:text-sm font-medium uppercase tracking-[0.14em] backdrop-blur-md bg-[#FAF7F2]/5"
              >
                <Phone className="h-4 w-4 text-[#DFC29D]" strokeWidth={1.6} />
                Liên hệ
              </MagneticButton>
            </Link>
          </motion.div>

          {/* Editorial Credentials Bar */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.85 }}
            className="mt-14 grid grid-cols-3 gap-4 sm:gap-8 max-w-xl border-t border-[#C59B6D]/30 pt-6"
          >
            <div>
              <div className="font-display text-2xl sm:text-3xl text-[#DFC29D]">
                <AnimatedCounter target={10} suffix="+" duration={1100} />
              </div>
              <div className="mt-0.5 text-[11px] sm:text-xs text-[#FAF7F2]/70">
                Hạng mục cưới & sự kiện
              </div>
            </div>
            <div>
              <div className="font-display text-2xl sm:text-3xl text-[#DFC29D]">Ngày & Đêm</div>
              <div className="mt-0.5 text-[11px] sm:text-xs text-[#FAF7F2]/70">
                Chuyên sâu 2 không gian
              </div>
            </div>
            <div>
              <div className="font-display text-2xl sm:text-3xl text-[#DFC29D]">
                <AnimatedCounter target={100} suffix="%" duration={1350} />
              </div>
              <div className="mt-0.5 text-[11px] sm:text-xs text-[#FAF7F2]/70">
                Đúng giờ & minh bạch giá
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Delicate Scroll Indicator */}
      <motion.button
        type="button"
        onClick={() => scrollToTarget("#nhom-dich-vu", -84)}
        aria-label="Cuộn xuống xem dịch vụ"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.8 }}
        className="hidden sm:flex absolute bottom-7 left-1/2 -translate-x-1/2 z-10 flex-col items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-[#DFC29D]/80 hover:text-[#FAF7F2] cursor-pointer"
      >
        <span>Cuộn khám phá</span>
        <motion.span
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <ArrowDown className="h-4 w-4" strokeWidth={1.4} />
        </motion.span>
      </motion.button>
    </section>
  );
}
