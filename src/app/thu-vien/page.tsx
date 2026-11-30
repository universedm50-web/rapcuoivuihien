"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Expand, Filter, Moon, Play, RotateCcw, Sparkles, Sun } from "lucide-react";
import { useCms } from "@/context/CmsContext";
import {
  COLOR_TONE_LABELS,
  GALLERY_CATEGORY_LABELS,
  SPACE_MODE_LABELS,
} from "@/lib/format";
import { CurtainReveal, SplitTextReveal } from "@/components/motion/MotionPrimitives";
import { EditorialMedia } from "@/components/EditorialMedia";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { LightboxModal, type LightboxItem } from "@/components/LightboxModal";
import type { ColorTone, GalleryItem, SpaceMode } from "@/lib/types";

export default function GalleryPage() {
  const { cms } = useCms();

  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [toneFilter, setToneFilter] = useState<ColorTone | "all">("all");
  const [spaceFilter, setSpaceFilter] = useState<SpaceMode | "all">("all");
  const [activeLightbox, setActiveLightbox] = useState<LightboxItem | null>(null);

  const isNightView = spaceFilter === "night";

  const filteredItems = useMemo(() => {
    return cms.gallery.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) return false;
      if (toneFilter !== "all" && item.tone !== toneFilter) return false;
      if (spaceFilter !== "all" && item.space !== spaceFilter) return false;
      return true;
    });
  }, [cms.gallery, categoryFilter, toneFilter, spaceFilter]);

  const hasActiveFilter =
    categoryFilter !== "all" || toneFilter !== "all" || spaceFilter !== "all";

  const resetFilters = () => {
    setCategoryFilter("all");
    setToneFilter("all");
    setSpaceFilter("all");
  };

  const aspectClasses = (aspect: GalleryItem["aspect"]) => {
    if (aspect === "tall") return "aspect-[3/4]";
    if (aspect === "wide") return "aspect-[16/10]";
    if (aspect === "square") return "aspect-square";
    return "aspect-[4/5]";
  };

  return (
    <div
      className={`pt-28 pb-24 transition-colors duration-700 ease-out ${
        isNightView
          ? "bg-[#3A322F] text-[#FAF7F2]"
          : "bg-[#FAF7F2] text-[#3A322F]"
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Header */}
        <div className="max-w-3xl pb-10">
          <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.28em] text-[#C59B6D]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Hồ Sơ Năng Lực Thi Công Thực Tế</span>
          </div>
          <SplitTextReveal
            text="Thư Viện Công Trình & Biến Hóa Không Gian"
            as="h1"
            immediate
            className={`mt-3 font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.12] ${
              isNightView ? "text-[#FAF7F2]" : "text-[#3A322F]"
            }`}
          />
          <p
            className={`mt-4 font-editorial italic text-xl sm:text-2xl ${
              isNightView ? "text-[#DFC29D]" : "text-[#6E635E]"
            }`}
          >
            Chọn nhanh theo hạng mục, tông màu tiệc và không gian ngày / đêm — bấm vào từng mẫu để phóng to và nhận báo giá Zalo theo mã mẫu.
          </p>
        </div>

        {/* Instant Multi-Criteria Filter Bar (Zero Reload) */}
        <div
          className={`rounded-3xl border p-5 sm:p-6 space-y-5 transition-colors duration-700 ${
            isNightView
              ? "border-[#C59B6D]/45 bg-[#292321]/85"
              : "border-[#C59B6D]/35 bg-white/85"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C59B6D]">
              <Filter className="h-4 w-4" strokeWidth={1.6} />
              <span>Bộ lọc đa tiêu chí ({filteredItems.length} mẫu phù hợp)</span>
            </div>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C59B6D] hover:underline cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Đặt lại bộ lọc
              </button>
            )}
          </div>

          {/* Row 1: Category */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] uppercase tracking-[0.16em] opacity-60 mr-1">
              Hạng mục:
            </span>
            <button
              type="button"
              onClick={() => setCategoryFilter("all")}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                categoryFilter === "all"
                  ? "border-[#C59B6D] bg-[#C59B6D] text-[#FAF7F2]"
                  : "border-[#C59B6D]/35 hover:border-[#C59B6D]"
              }`}
            >
              Tất cả
            </button>
            {Object.entries(GALLERY_CATEGORY_LABELS).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCategoryFilter(key)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  categoryFilter === key
                    ? "border-[#C59B6D] bg-[#C59B6D] text-[#FAF7F2]"
                    : "border-[#C59B6D]/35 hover:border-[#C59B6D]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Row 2: Color Tone & Day/Night Space */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-3 border-t border-[#C59B6D]/20">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] uppercase tracking-[0.16em] opacity-60 mr-1">
                Tông màu:
              </span>
              <button
                type="button"
                onClick={() => setToneFilter("all")}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  toneFilter === "all"
                    ? "border-[#C59B6D] bg-[#C59B6D] text-[#FAF7F2]"
                    : "border-[#C59B6D]/35 hover:border-[#C59B6D]"
                }`}
              >
                Tất cả màu
              </button>
              {(Object.entries(COLOR_TONE_LABELS) as [ColorTone, { label: string; swatch: string }][]).map(
                ([key, info]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setToneFilter(key)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      toneFilter === key
                        ? "border-[#C59B6D] bg-[#C59B6D] text-[#FAF7F2]"
                        : "border-[#C59B6D]/35 hover:border-[#C59B6D]"
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/20"
                      style={{ backgroundColor: info.swatch }}
                    />
                    {info.label}
                  </button>
                )
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] uppercase tracking-[0.16em] opacity-60 mr-1">
                Không gian:
              </span>
              {(["all", "day", "night"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSpaceFilter(mode)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    spaceFilter === mode
                      ? "border-[#C59B6D] bg-[#C59B6D] text-[#FAF7F2]"
                      : "border-[#C59B6D]/35 hover:border-[#C59B6D]"
                  }`}
                >
                  {mode === "day" && <Sun className="h-3.5 w-3.5" />}
                  {mode === "night" && <Moon className="h-3.5 w-3.5" />}
                  {mode === "all" ? "Cả Ngày & Đêm" : SPACE_MODE_LABELS[mode]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Masonry Editorial Grid */}
        {filteredItems.length === 0 ? (
          <div className="my-20 rounded-3xl border border-dashed border-[#C59B6D]/50 p-12 text-center">
            <p className="font-display text-2xl">Chưa có mẫu nào khớp đồng thời các tiêu chí này</p>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-shimmer mt-5 rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              Xem toàn bộ thư viện
            </button>
          </div>
        ) : (
          <div className="mt-12 columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            <AnimatePresence>
              {filteredItems.map((item) => (
                <motion.article
                  layout
                  key={item.id}
                  data-cursor="view"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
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
                  className={`group break-inside-avoid cursor-pointer overflow-hidden rounded-3xl border transition-all duration-400 ${
                    isNightView
                      ? "border-[#C59B6D]/35 bg-[#292321] hover:border-[#C59B6D]"
                      : "border-[#C59B6D]/30 bg-white hover:border-[#C59B6D] hover:shadow-xl"
                  }`}
                >
                  <div className={`relative w-full ${aspectClasses(item.aspect)}`}>
                    <CurtainReveal className="h-full w-full">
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
                        className="h-full w-full transition-transform duration-700 group-hover:scale-105"
                      />
                    </CurtainReveal>

                    <div className="absolute top-3.5 left-3.5 z-20 rounded-full bg-[#292321]/80 backdrop-blur-md px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#DFC29D]">
                      {item.code}
                    </div>
                    <div className="absolute top-3.5 right-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF7F2]/90 text-[#3A322F] group-hover:bg-[#C59B6D] group-hover:text-white transition-colors">
                      {item.mediaType === "video" ? (
                        <Play className="h-4 w-4 ml-0.5 fill-current" />
                      ) : (
                        <Expand className="h-4 w-4" />
                      )}
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between text-[11px] text-[#C59B6D]">
                      <span>{GALLERY_CATEGORY_LABELS[item.category]}</span>
                      <span>{SPACE_MODE_LABELS[item.space]}</span>
                    </div>
                    <h3
                      className={`mt-1.5 font-display text-xl leading-snug ${
                        isNightView ? "text-[#FAF7F2]" : "text-[#3A322F]"
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p
                      className={`mt-1.5 text-xs leading-relaxed ${
                        isNightView ? "text-[#FAF7F2]/70" : "text-[#6E635E]"
                      }`}
                    >
                      {item.description}
                    </p>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Dedicated Before / After Comparison Showcase */}
        <section className="mt-24 pt-16 border-t border-[#C59B6D]/30 space-y-14">
          <div className="max-w-2xl">
            <span className="text-xs font-medium uppercase tracking-[0.28em] text-[#C59B6D]">
              Trước & Sau Khi Dựng Rạp
            </span>
            <h2
              className={`mt-2 font-display text-3xl sm:text-4xl ${
                isNightView ? "text-[#FAF7F2]" : "text-[#3A322F]"
              }`}
            >
              Chứng Minh Thực Tế Khả Năng Biến Hóa Mặt Bằng
            </h2>
          </div>

          <div className="space-y-16">
            {cms.beforeAfter.map((pair) => (
              <BeforeAfterSlider key={pair.id} pair={pair} darkTheme={isNightView} />
            ))}
          </div>
        </section>
      </div>

      <LightboxModal
        item={activeLightbox}
        items={filteredItems.map((g) => ({
          code: g.code,
          title: g.title,
          subtitle: g.location,
          tone: g.tone,
          space: g.space,
          mediaType: g.mediaType,
          imageUrl: g.imageUrl,
          placeholderVariant: g.placeholderVariant,
        }))}
        onSelectItem={setActiveLightbox}
        onClose={() => setActiveLightbox(null)}
      />
    </div>
  );
}
