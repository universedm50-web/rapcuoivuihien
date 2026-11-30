"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, BookOpen, Expand } from "lucide-react";
import { useCms } from "@/context/CmsContext";
import { CurtainReveal, SplitTextReveal } from "../motion/MotionPrimitives";
import { EditorialMedia } from "../EditorialMedia";
import { LightboxModal, type LightboxItem } from "../LightboxModal";
import { COLOR_TONE_LABELS, SPACE_MODE_LABELS } from "@/lib/format";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function LookbookHorizontalSection() {
  const { cms } = useCms();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [activeLightbox, setActiveLightbox] = useState<LightboxItem | null>(null);
  const [mobileActiveIdx, setMobileActiveIdx] = useState(0);

  const handleMobileScroll = () => {
    const el = trackRef.current;
    if (!el || window.innerWidth >= 1024) return;
    const cardW = el.firstElementChild?.getBoundingClientRect().width ?? 320;
    const idx = Math.round(el.scrollLeft / (cardW + 20));
    setMobileActiveIdx(Math.max(0, Math.min(cms.lookbook.length - 1, idx)));
  };

  const scrollToMobileSlide = (idx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const cardW = el.firstElementChild?.getBoundingClientRect().width ?? 320;
    el.scrollTo({ left: idx * (cardW + 20), behavior: "smooth" });
    setMobileActiveIdx(idx);
  };

  // Desktop GSAP ScrollTrigger Pinned Horizontal Lookbook — perfectly centered below fixed header
  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const wrapper = wrapperRef.current;
      const track = trackRef.current;
      if (!wrapper || !track) return;

      const getScrollDistance = () =>
        Math.max(0, track.scrollWidth - window.innerWidth + 48);

      const tween = gsap.to(track, {
        x: () => -getScrollDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: wrapper,
          start: "top top",
          end: () => `+=${Math.max(850, getScrollDistance() + 180)}`,
          pin: true,
          scrub: 0.85,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, self.progress)})`;
            }
          },
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    return () => mm.revert();
  }, [cms.lookbook.length]);

  return (
    <section className="relative bg-[#F4EEE4] border-y border-[#C59B6D]/30 overflow-hidden">
      {/*
        Exact viewport-height container on desktop (lg:h-[100svh]) with top padding
        clearing the fixed ~72px Glassmorphism Header so the entire Lookbook
        (Header + Cards + Progress Bar) sits dead-center vertically with zero bottom cut-off.
      */}
      <div
        ref={wrapperRef}
        className="lg:h-[100svh] flex flex-col justify-center py-16 lg:pt-[84px] lg:pb-6"
      >
        {/* Top Editorial Lookbook Header */}
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 mb-6 lg:mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.28em] text-[#C59B6D]">
              <BookOpen className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Lookbook Catalogue • Trượt Ngang Tạp Chí</span>
            </div>
            <SplitTextReveal
              text="Bộ Sưu Tập Cổng Cưới & Rạp Voan Tiêu Biểu"
              as="h2"
              className="mt-1.5 font-display text-2xl sm:text-3xl lg:text-[38px] leading-[1.15] text-[#3A322F]"
            />
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden lg:inline-block text-[11px] uppercase tracking-[0.2em] text-[#6E635E]">
              Cuộn để lật trang catalogue →
            </span>
            <Link
              href="/thu-vien"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B6D] px-4 py-2 text-xs font-medium uppercase tracking-[0.15em] text-[#3A322F] hover:bg-[#C59B6D] hover:text-[#FAF7F2] transition-colors"
            >
              Xem toàn bộ
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Horizontal Editorial Spread Track */}
        <div
          ref={trackRef}
          onScroll={handleMobileScroll}
          className="flex items-stretch gap-5 sm:gap-7 px-5 sm:px-8 lg:px-14 overflow-x-auto lg:overflow-visible snap-x snap-mandatory lg:snap-none no-scrollbar pb-3 lg:pb-0"
        >
          {cms.lookbook.map((slide, index) => {
            const isMobileFocused = index === mobileActiveIdx;
            return (
              <article
                key={slide.id}
                data-cursor="view"
                onClick={() =>
                  setActiveLightbox({
                    code: slide.code,
                    title: slide.title,
                    subtitle: slide.collection,
                    description: slide.subtitle,
                    specs: slide.specs,
                    space: slide.space,
                    tone: slide.tone,
                    imageUrl: slide.imageUrl,
                    placeholderVariant: slide.placeholderVariant,
                  })
                }
                className={`group relative shrink-0 snap-center w-[84vw] sm:w-[400px] lg:w-[430px] xl:w-[470px] cursor-pointer transition-all duration-400 ${
                  isMobileFocused
                    ? "scale-100 opacity-100"
                    : "scale-[0.94] opacity-75 lg:scale-100 lg:opacity-100"
                }`}
              >
                <div
                  className={`touch-luxury flex h-full flex-col justify-between overflow-hidden rounded-3xl border bg-[#FAF7F2] p-3 shadow-md transition-all duration-500 group-hover:border-[#C59B6D] group-hover:shadow-xl ${
                    isMobileFocused
                      ? "border-[#C59B6D] shadow-lg lg:border-[#C59B6D]/40"
                      : "border-[#C59B6D]/30"
                  }`}
                >
                <CurtainReveal
                  delay={index * 0.05}
                  className="aspect-[16/10] max-h-[38vh] w-full rounded-2xl"
                >
                  <EditorialMedia
                    imageUrl={slide.imageUrl}
                    alt={slide.title}
                    variant={slide.placeholderVariant}
                    space={slide.space}
                    tone={slide.tone}
                    code={slide.code}
                    caption={slide.title}
                    showWatermark
                    className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-105"
                  />

                  {/* Subtle Lightbox Expand Badge */}
                  <div className="absolute top-3 left-3 z-20 rounded-full bg-[#3A322F]/75 backdrop-blur-md px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[#DFC29D]">
                    {slide.code} • {SPACE_MODE_LABELS[slide.space]}
                  </div>
                  <div className="absolute top-3 right-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-[#FAF7F2]/90 text-[#3A322F] opacity-90 group-hover:bg-[#C59B6D] group-hover:text-[#FAF7F2] transition-colors">
                    <Expand className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </div>
                </CurtainReveal>

                <div className="px-2 pt-3.5 pb-1.5">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#C59B6D]">
                    <span>{slide.collection}</span>
                    <span>{COLOR_TONE_LABELS[slide.tone]?.label}</span>
                  </div>
                  <h3 className="mt-1 font-display text-xl lg:text-2xl text-[#3A322F] group-hover:text-[#A67E52] transition-colors">
                    {slide.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#6E635E] line-clamp-2 leading-relaxed">
                    {slide.subtitle}
                  </p>
                  <div className="mt-2.5 pt-2.5 border-t border-[#C59B6D]/20 text-[11px] text-[#6E635E] truncate">
                    {slide.specs}
                  </div>
                </div>
                </div>
              </article>
            );
          })}

          {/* End-of-catalogue Editorial CTA Card */}
          <div className="shrink-0 snap-center w-[75vw] sm:w-[320px] flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#C59B6D]/60 bg-[#FAF7F2]/75 p-7 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/icon-vh-light.png"
              alt="VH Monogram"
              className="h-14 w-14 object-contain opacity-90"
            />
            <h3 className="mt-4 font-display text-xl lg:text-2xl text-[#3A322F]">
              Khám Phá Trọn Bộ Thư Viện Thực Tế
            </h3>
            <p className="mt-2 font-editorial italic text-base lg:text-lg text-[#6E635E]">
              Lọc nhanh theo tông màu, hạng mục & không gian ngày / đêm
            </p>
            <Link
              href="/thu-vien"
              className="btn-shimmer mt-5 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em]"
            >
              Mở Thư Viện
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Mobile Luxury Champagne Pagination Dots */}
        <div className="flex lg:hidden items-center justify-center gap-2 mt-4">
          {cms.lookbook.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => scrollToMobileSlide(idx)}
              aria-label={`Xem mẫu Lookbook ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                idx === mobileActiveIdx
                  ? "w-7 bg-[#C59B6D]"
                  : "w-2 bg-[#C59B6D]/35"
              }`}
            />
          ))}
        </div>

        {/* Desktop Champagne Scroll Progress Indicator */}
        <div className="hidden lg:flex mx-auto w-full max-w-7xl px-8 mt-5 items-center gap-4">
          <span className="text-[10px] uppercase tracking-[0.24em] text-[#C59B6D] shrink-0">
            01 / {String(cms.lookbook.length).padStart(2, "0")}
          </span>
          <div className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-[#C59B6D]/25">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-[#C59B6D]"
              style={{ transform: "scaleX(0.06)" }}
            />
          </div>
          <span className="text-[10px] uppercase tracking-[0.22em] text-[#6E635E] shrink-0">
            Vui Hiền Catalogue
          </span>
        </div>
      </div>

      <LightboxModal
        item={activeLightbox}
        items={cms.lookbook.map((item) => ({
          code: item.code,
          title: item.title,
          subtitle: item.subtitle,
          tone: item.tone,
          space: item.space,
          imageUrl: item.imageUrl,
          placeholderVariant: item.placeholderVariant,
        }))}
        onSelectItem={setActiveLightbox}
        onClose={() => setActiveLightbox(null)}
      />
    </section>
  );
}
