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
  const [activeLightbox, setActiveLightbox] = useState<LightboxItem | null>(null);

  // Desktop GSAP ScrollTrigger Pinned Horizontal Lookbook
  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const wrapper = wrapperRef.current;
      const track = trackRef.current;
      if (!wrapper || !track) return;

      const getScrollAmount = () => -(track.scrollWidth - window.innerWidth + 120);

      const tween = gsap.to(track, {
        x: getScrollAmount,
        ease: "none",
        scrollTrigger: {
          trigger: wrapper,
          start: "top top",
          end: () => `+=${Math.max(900, track.scrollWidth - window.innerWidth + 240)}`,
          pin: true,
          scrub: 0.9,
          invalidateOnRefresh: true,
          anticipatePin: 1,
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
      <div ref={wrapperRef} className="lg:min-h-screen flex flex-col justify-center py-20 lg:py-16">
        {/* Top Editorial Lookbook Header */}
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 mb-8 lg:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.28em] text-[#C59B6D]">
              <BookOpen className="h-4 w-4" strokeWidth={1.5} />
              <span>Lookbook Catalogue • Trượt Ngang Tạp Chí</span>
            </div>
            <SplitTextReveal
              text="Bộ Sưu Tập Cổng Cưới & Rạp Voan Tiêu Biểu"
              as="h2"
              className="mt-2.5 font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.15] text-[#3A322F]"
            />
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden lg:inline-block text-xs uppercase tracking-[0.2em] text-[#6E635E]">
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
          className="flex gap-6 sm:gap-8 px-5 sm:px-8 lg:px-16 overflow-x-auto lg:overflow-visible snap-x snap-mandatory lg:snap-none no-scrollbar pb-4 lg:pb-0"
        >
          {cms.lookbook.map((slide, index) => (
            <article
              key={slide.id}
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
              className="group relative shrink-0 snap-center w-[84vw] sm:w-[440px] lg:w-[500px] cursor-pointer"
            >
              <div className="overflow-hidden rounded-3xl border border-[#C59B6D]/40 bg-[#FAF7F2] p-3.5 shadow-md transition-all duration-500 group-hover:border-[#C59B6D] group-hover:shadow-xl">
                <CurtainReveal delay={index * 0.06} className="aspect-[4/5] sm:aspect-[5/4] w-full rounded-2xl">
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
                  <div className="absolute top-3.5 left-3.5 z-20 rounded-full bg-[#3A322F]/75 backdrop-blur-md px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[#DFC29D]">
                    {slide.code} • {SPACE_MODE_LABELS[slide.space]}
                  </div>
                  <div className="absolute top-3.5 right-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF7F2]/90 text-[#3A322F] opacity-90 group-hover:bg-[#C59B6D] group-hover:text-[#FAF7F2] transition-colors">
                    <Expand className="h-4 w-4" strokeWidth={1.6} />
                  </div>
                </CurtainReveal>

                <div className="px-2 pt-4 pb-2">
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#C59B6D]">
                    <span>{slide.collection}</span>
                    <span>{COLOR_TONE_LABELS[slide.tone]?.label}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-2xl text-[#3A322F] group-hover:text-[#A67E52] transition-colors">
                    {slide.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#6E635E] line-clamp-2 leading-relaxed">
                    {slide.subtitle}
                  </p>
                  <div className="mt-3 pt-3 border-t border-[#C59B6D]/20 text-xs text-[#6E635E]">
                    {slide.specs}
                  </div>
                </div>
              </div>
            </article>
          ))}

          {/* End-of-catalogue Editorial CTA Card */}
          <div className="shrink-0 snap-center w-[75vw] sm:w-[340px] flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#C59B6D]/60 bg-[#FAF7F2]/75 p-8 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/icon-vh-light.png"
              alt="VH Monogram"
              className="h-16 w-16 object-contain opacity-90"
            />
            <h3 className="mt-5 font-display text-2xl text-[#3A322F]">
              Khám Phá Trọn Bộ Thư Viện Thực Tế
            </h3>
            <p className="mt-2 font-editorial italic text-lg text-[#6E635E]">
              Lọc nhanh theo tông màu, hạng mục & không gian ngày / đêm
            </p>
            <Link
              href="/thu-vien"
              className="btn-shimmer mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em]"
            >
              Mở Thư Viện
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      <LightboxModal item={activeLightbox} onClose={() => setActiveLightbox(null)} />
    </section>
  );
}
