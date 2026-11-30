"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CalendarCheck, Expand, Moon, Play, Sun } from "lucide-react";
import { useCms } from "@/context/CmsContext";
import { CurtainReveal, MagneticButton, SplitTextReveal } from "../motion/MotionPrimitives";
import { EditorialMedia } from "../EditorialMedia";
import { BeforeAfterSlider } from "../BeforeAfterSlider";
import { LightboxModal, type LightboxItem } from "../LightboxModal";
import type { SpaceMode } from "@/lib/types";
import { COLOR_TONE_LABELS, GALLERY_CATEGORY_LABELS } from "@/lib/format";

export function DayNightAlbumSection() {
  const { cms } = useCms();
  const [spaceMode, setSpaceMode] = useState<SpaceMode>("day");
  const [selectedPairIndex, setSelectedPairIndex] = useState(0);
  const [activeLightbox, setActiveLightbox] = useState<LightboxItem | null>(null);

  const isNight = spaceMode === "night";

  const filteredPhotos = useMemo(() => {
    return cms.gallery.filter((g) => g.space === spaceMode);
  }, [cms.gallery, spaceMode]);

  const matchingPairs = useMemo(() => {
    const bySpace = cms.beforeAfter.filter((pair) => pair.space === spaceMode);
    return bySpace.length > 0 ? bySpace : cms.beforeAfter;
  }, [cms.beforeAfter, spaceMode]);

  const activeBeforeAfter =
    matchingPairs[selectedPairIndex % Math.max(1, matchingPairs.length)] ?? cms.beforeAfter[0];

  return (
    <section
      className={`relative py-10 lg:py-14 transition-colors duration-700 ease-out ${
        isNight
          ? "bg-[#3A322F] text-[#FAF7F2]"
          : "bg-[#FAF7F2] text-[#3A322F]"
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Header + Interactive Day/Night Theme Flip Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b border-[#C59B6D]/30">
          <div className="max-w-2xl">
            <span className="text-xs font-medium uppercase tracking-[0.28em] text-[#C59B6D]">
              Album Thực Tế • Đảo Tông Sáng – Tối
            </span>
            <SplitTextReveal
              text="Hai Diện Mạo Đẳng Cấp Từ Nắng Chiều Đến Đêm Sao"
              as="h2"
              className={`mt-3 font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.15] transition-colors duration-700 ${
                isNight ? "text-[#FAF7F2]" : "text-[#3A322F]"
              }`}
            />
            <p
              className={`mt-3 font-editorial italic text-xl transition-colors duration-700 ${
                isNight ? "text-[#DFC29D]" : "text-[#6E635E]"
              }`}
            >
              Chuyển đổi trực tiếp giữa không gian tiệc ban ngày thanh tao và tiệc buổi tối lung linh ánh sáng.
            </p>
          </div>

          {/* 02 Space Mode Tabs */}
          <div
            className={`inline-flex self-start lg:self-end rounded-full border p-1.5 transition-colors duration-700 ${
              isNight
                ? "border-[#C59B6D]/50 bg-[#292321]"
                : "border-[#C59B6D]/50 bg-[#F2ECE1]"
            }`}
          >
            <button
              type="button"
              onClick={() => setSpaceMode("day")}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-all duration-400 cursor-pointer ${
                !isNight
                  ? "bg-[#C59B6D] text-[#FAF7F2] shadow-md"
                  : "text-[#FAF7F2]/70 hover:text-[#FAF7F2]"
              }`}
            >
              <Sun className="h-4 w-4" strokeWidth={1.6} />
              Tiệc ban ngày
            </button>
            <button
              type="button"
              onClick={() => setSpaceMode("night")}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-all duration-400 cursor-pointer ${
                isNight
                  ? "bg-[#C59B6D] text-[#FAF7F2] shadow-md"
                  : "text-[#3A322F]/75 hover:text-[#3A322F]"
              }`}
            >
              <Moon className="h-4 w-4" strokeWidth={1.6} />
              Tiệc buổi tối
            </button>
          </div>
        </div>

        {/* Asymmetric Editorial Masonry Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={spaceMode}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="mt-12 grid grid-cols-1 md:grid-cols-12 gap-6"
          >
            {filteredPhotos.map((item, idx) => {
              // Repeating asymmetric editorial layout: 7 cols + 5 cols, then 5 cols + 7 cols
              const pattern = idx % 4;
              const colSpan =
                pattern === 0
                  ? "md:col-span-7 aspect-[16/11]"
                  : pattern === 1
                  ? "md:col-span-5 aspect-[4/4]"
                  : pattern === 2
                  ? "md:col-span-5 aspect-[4/4]"
                  : "md:col-span-7 aspect-[16/11]";

              return (
                <article
                  key={item.id}
                  data-cursor="view"
                  onClick={() =>
                    setActiveLightbox({
                      code: item.code,
                      title: item.title,
                      description: item.description,
                      location: item.location,
                      tone: item.tone,
                      space: item.space,
                      mediaType: item.mediaType,
                      imageUrl: item.imageUrl,
                      placeholderVariant: item.placeholderVariant,
                    })
                  }
                  className={`group relative cursor-pointer overflow-hidden rounded-3xl border transition-all duration-500 ${
                    isNight
                      ? "border-[#C59B6D]/35 bg-[#292321] hover:border-[#C59B6D]"
                      : "border-[#C59B6D]/35 bg-white hover:border-[#C59B6D]"
                  } ${colSpan}`}
                >
                  <CurtainReveal delay={idx * 0.08} className="h-full w-full">
                    <EditorialMedia
                      imageUrl={item.imageUrl}
                      alt={item.title}
                      variant={item.placeholderVariant}
                      space={item.space}
                      tone={item.tone}
                      code={item.code}
                      caption={item.title}
                      mediaType={item.mediaType}
                      showWatermark
                      className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </CurtainReveal>

                  {/* Editorial Overlay Caption */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#1F1A18]/90 via-[#1F1A18]/45 to-transparent p-5 sm:p-6 text-[#FAF7F2]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] uppercase tracking-[0.22em] text-[#DFC29D]">
                        {item.code} • {GALLERY_CATEGORY_LABELS[item.category]}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/15 backdrop-blur-sm px-2.5 py-0.5 text-[10px]">
                        {item.mediaType === "video" ? (
                          <>
                            <Play className="h-2.5 w-2.5 fill-current" /> Video
                          </>
                        ) : (
                          <>
                            <Expand className="h-2.5 w-2.5" /> Phóng to
                          </>
                        )}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-lg sm:text-xl leading-snug">
                      {item.title}
                    </h3>
                    <div className="mt-1 flex items-center gap-3 text-xs text-[#FAF7F2]/75">
                      <span>{item.location}</span>
                      <span>•</span>
                      <span>{COLOR_TONE_LABELS[item.tone]?.label}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* Dedicated Interactive Before / After Transformation Showcase */}
        {activeBeforeAfter && (
          <div className="mt-20 pt-16 border-t border-[#C59B6D]/30">
            <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-medium uppercase tracking-[0.28em] text-[#C59B6D]">
                  Chứng Minh Năng Lực Biến Hóa Không Gian
                </span>
                <h3
                  className={`mt-2 font-display text-2xl sm:text-3xl lg:text-4xl ${
                    isNight ? "text-[#FAF7F2]" : "text-[#3A322F]"
                  }`}
                >
                  Thanh Trượt Trước & Sau Thi Công
                </h3>
              </div>
              <p
                className={`font-editorial italic text-lg max-w-md ${
                  isNight ? "text-[#FAF7F2]/75" : "text-[#6E635E]"
                }`}
              >
                Xóa tan nỗi lo sân nhà hẹp, địa hình khó hay mặt bằng trống — kéo thanh trượt để xem sự thay đổi.
              </p>
            </div>

            {matchingPairs.length > 1 && (
              <div className="mb-5 flex flex-wrap gap-2">
                {matchingPairs.map((pair, pIdx) => (
                  <button
                    key={pair.id}
                    type="button"
                    onClick={() => setSelectedPairIndex(pIdx)}
                    className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      selectedPairIndex % matchingPairs.length === pIdx
                        ? "border-[#C59B6D] bg-[#C59B6D] text-[#FAF7F2]"
                        : isNight
                        ? "border-[#C59B6D]/40 text-[#FAF7F2]/80 hover:border-[#C59B6D]"
                        : "border-[#C59B6D]/40 text-[#3A322F] hover:border-[#C59B6D]"
                    }`}
                  >
                    {pair.code} — {pair.title}
                  </button>
                ))}
              </div>
            )}

            <BeforeAfterSlider pair={activeBeforeAfter} darkTheme={isNight} />
          </div>
        )}

        {/* Section Bottom CTAs */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link href="/thu-vien">
            <MagneticButton className="px-7 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em]">
              Xem toàn bộ thư viện
              <ArrowRight className="h-4 w-4" />
            </MagneticButton>
          </Link>

          <Link href="/lien-he">
            <MagneticButton
              variant={isNight ? "outline" : "dark"}
              className="px-7 py-3.5 text-xs sm:text-sm font-medium uppercase tracking-[0.14em]"
            >
              <CalendarCheck className="h-4 w-4 text-[#DFC29D]" />
              Liên hệ
            </MagneticButton>
          </Link>
        </div>
      </div>

      <LightboxModal
        item={activeLightbox}
        items={filteredPhotos.map((photo) => ({
          code: photo.code,
          title: photo.title,
          subtitle: photo.location,
          tone: photo.tone,
          space: photo.space,
          mediaType: photo.mediaType,
          imageUrl: photo.imageUrl,
          placeholderVariant: photo.placeholderVariant,
        }))}
        onSelectItem={setActiveLightbox}
        onClose={() => setActiveLightbox(null)}
      />
    </section>
  );
}
