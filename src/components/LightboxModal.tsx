"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { EditorialMedia } from "./EditorialMedia";
import { useCms } from "@/context/CmsContext";
import type { ColorTone, PlaceholderVariant, SpaceMode } from "@/lib/types";

export interface LightboxItem {
  code: string;
  title: string;
  subtitle?: string;
  description?: string;
  location?: string;
  specs?: string;
  tone?: ColorTone;
  space?: SpaceMode;
  mediaType?: "image" | "video";
  imageUrl?: string | null;
  placeholderVariant?: PlaceholderVariant;
}

const LUXURY_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function FrameContent({
  item,
  isSide = false,
}: {
  item: LightboxItem;
  isSide?: boolean;
}) {
  if (item.imageUrl) {
    if (item.mediaType === "video" && !isSide) {
      return (
        <video
          src={item.imageUrl}
          controls
          autoPlay
          playsInline
          className="block max-h-[74vh] w-auto max-w-full mx-auto"
        />
      );
    }
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={item.imageUrl}
        alt={item.title}
        className={`block mx-auto select-none ${
          isSide
            ? "h-[46vh] w-[36vw] max-w-[440px] object-cover"
            : "max-h-[74vh] w-auto max-w-[78vw] sm:max-w-[68vw] object-contain"
        }`}
      />
    );
  }

  return (
    <div
      className={
        isSide
          ? "h-[46vh] w-[36vw] max-w-[440px] overflow-hidden"
          : "w-[min(80vw,780px)] aspect-[16/10] overflow-hidden"
      }
    >
      <EditorialMedia
        imageUrl={item.imageUrl}
        alt={item.title}
        variant={item.placeholderVariant ?? "day-tent"}
        space={item.space}
        tone={item.tone}
        code={item.code}
        caption={item.title}
        mediaType={item.mediaType}
        showWatermark={false}
        className="h-full w-full"
      />
    </div>
  );
}

export function LightboxModal({
  item,
  items,
  onSelectItem,
  onClose,
}: {
  item: LightboxItem | null;
  items?: LightboxItem[];
  onSelectItem?: (next: LightboxItem) => void;
  onClose: () => void;
}) {
  const { cms } = useCms();
  const [direction, setDirection] = useState<1 | -1>(1);
  const [internalItem, setInternalItem] = useState<LightboxItem | null>(null);

  useEffect(() => {
    setInternalItem(item);
  }, [item]);

  const activeItem = internalItem ?? item;

  // Build a stable, deduplicated circular album of ALL unique photos across the site
  // so every slide is distinct and loops seamlessly: 0 -> 1 -> ... -> N-1 -> 0.
  const albumItems = useMemo<LightboxItem[]>(() => {
    const seenUrls = new Set<string>();
    const seenCodes = new Set<string>();
    const result: LightboxItem[] = [];

    const pushUnique = (candidate: LightboxItem) => {
      if (candidate.imageUrl) {
        if (seenUrls.has(candidate.imageUrl)) return;
        seenUrls.add(candidate.imageUrl);
      } else {
        if (seenCodes.has(candidate.code)) return;
      }
      seenCodes.add(candidate.code);
      result.push(candidate);
    };

    if (items && items.length > 0) {
      items.forEach((it) => {
        if (it.imageUrl || !item?.imageUrl) {
          pushUnique(it);
        }
      });
    }

    cms.gallery.forEach((g) => {
      if (!g.imageUrl) return;
      pushUnique({
        code: g.code,
        title: g.title,
        subtitle: g.location,
        tone: g.tone,
        space: g.space,
        mediaType: g.mediaType,
        imageUrl: g.imageUrl,
        placeholderVariant: g.placeholderVariant,
      });
    });

    cms.lookbook.forEach((l) => {
      if (!l.imageUrl) return;
      pushUnique({
        code: l.code,
        title: l.title,
        subtitle: l.subtitle,
        tone: l.tone,
        space: l.space,
        imageUrl: l.imageUrl,
        placeholderVariant: l.placeholderVariant,
      });
    });

    cms.serviceGroups.forEach((sg) => {
      if (!sg.previewImageUrl) return;
      pushUnique({
        code: `VH-NHOM-${sg.number}`,
        title: sg.name,
        subtitle: sg.tagline,
        imageUrl: sg.previewImageUrl,
        placeholderVariant: sg.placeholderVariant,
      });
    });

    cms.services.forEach((svc) => {
      if (svc.featuredImageUrl) {
        pushUnique({
          code: `VH-SVC-${svc.id}`,
          title: svc.name,
          imageUrl: svc.featuredImageUrl,
          placeholderVariant: svc.placeholderVariant,
        });
      }
      svc.galleryImages.forEach((url, idx) => {
        if (!url) return;
        pushUnique({
          code: `VH-SVC-${svc.id}-${idx + 2}`,
          title: svc.name,
          imageUrl: url,
          placeholderVariant: svc.placeholderVariant,
        });
      });
    });

    if (item) {
      pushUnique(item);
    }

    return result;
  }, [item, items, cms.gallery, cms.lookbook, cms.serviceGroups, cms.services]);

  const currentIndex = useMemo(() => {
    if (!activeItem || albumItems.length === 0) return -1;
    if (activeItem.imageUrl) {
      const byUrl = albumItems.findIndex((x) => x.imageUrl === activeItem.imageUrl);
      if (byUrl !== -1) return byUrl;
    }
    return albumItems.findIndex((x) => x.code === activeItem.code);
  }, [activeItem, albumItems]);

  const hasCarousel = albumItems.length > 1 && currentIndex !== -1;

  const prevItem = hasCarousel
    ? albumItems[(currentIndex - 1 + albumItems.length) % albumItems.length]
    : null;
  const nextItem =
    hasCarousel && albumItems.length > 2
      ? albumItems[(currentIndex + 1) % albumItems.length]
      : null;

  const goTo = useCallback(
    (target: LightboxItem | null, dir: 1 | -1) => {
      if (!target) return;
      setDirection(dir);
      setInternalItem(target);
      onSelectItem?.(target);
    },
    [onSelectItem]
  );

  useEffect(() => {
    if (!activeItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && prevItem) goTo(prevItem, -1);
      if (e.key === "ArrowRight" && (nextItem ?? prevItem)) goTo(nextItem ?? prevItem, 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeItem, prevItem, nextItem, goTo, onClose]);

  return (
    <AnimatePresence>
      {activeItem && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#080605]/95 backdrop-blur-lg overflow-hidden p-4 sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          {/* Ambient Champagne Spotlight */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(197,155,109,0.14)_0%,transparent_58%)]" />

          {/* Close Button (Top Right of Viewport) */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Đóng cửa sổ xem ảnh"
            className="fixed top-4 right-4 sm:top-6 sm:right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[#E6CA9E]/70 bg-[#14100E]/90 text-[#E6CA9E] shadow-[0_8px_28px_rgba(0,0,0,0.75)] backdrop-blur-md hover:bg-[#C59B6D] hover:text-[#14100E] transition-colors duration-200 cursor-pointer"
          >
            <X className="h-5 w-5" strokeWidth={1.8} />
          </button>

          {/* Left Navigation Arrow */}
          {hasCarousel && prevItem && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goTo(prevItem, -1);
              }}
              aria-label="Ảnh trước"
              className="fixed left-3 sm:left-6 z-40 flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-[#E6CA9E]/65 bg-[#14100E]/85 text-[#E6CA9E] shadow-[0_10px_30px_rgba(0,0,0,0.7)] backdrop-blur-md hover:bg-[#C59B6D] hover:text-[#14100E] hover:scale-105 transition-all duration-200 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.8} />
            </button>
          )}

          {/* Right Navigation Arrow */}
          {hasCarousel && (nextItem ?? prevItem) && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goTo(nextItem ?? prevItem, 1);
              }}
              aria-label="Ảnh tiếp theo"
              className="fixed right-3 sm:right-6 z-40 flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-[#E6CA9E]/65 bg-[#14100E]/85 text-[#E6CA9E] shadow-[0_10px_30px_rgba(0,0,0,0.7)] backdrop-blur-md hover:bg-[#C59B6D] hover:text-[#14100E] hover:scale-105 transition-all duration-200 cursor-pointer"
            >
              <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.8} />
            </button>
          )}

          {/* 3D Album Stage */}
          <div
            className="relative flex w-full max-w-[96vw] items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Left Recessed Side Photo */}
            {hasCarousel && prevItem && (
              <motion.button
                type="button"
                key={`prev-${prevItem.code}-${currentIndex}`}
                onClick={() => goTo(prevItem, -1)}
                initial={{ opacity: 0, x: -30, scale: 0.72 }}
                animate={{ opacity: 0.42, x: 0, scale: 0.78 }}
                whileHover={{ opacity: 0.72, scale: 0.81 }}
                transition={{ duration: 0.45, ease: LUXURY_EASE }}
                aria-label={`Xem ${prevItem.title}`}
                className="hidden md:block absolute left-2 lg:left-8 z-10 cursor-pointer rounded-[20px] border border-[#C59B6D]/35 bg-[#120E0C] p-2 shadow-2xl brightness-50 hover:brightness-75 transition-[filter] duration-300 focus:outline-none"
              >
                <div className="rounded-[13px] overflow-hidden ring-1 ring-[#DFC29D]/25">
                  <FrameContent item={prevItem} isSide />
                </div>
              </motion.button>
            )}

            {/* Center Active Luxury Frame */}
            <AnimatePresence mode="popLayout" custom={direction}>
              <motion.div
                key={`${activeItem.code}-${activeItem.imageUrl ?? "placeholder"}`}
                custom={direction}
                initial={{ opacity: 0, x: direction * 90, scale: 0.93 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: direction * -90, scale: 0.93 }}
                transition={{ duration: 0.46, ease: LUXURY_EASE }}
                className="relative z-20"
              >
                {/* Outer Metallic Gold Rim */}
                <div className="relative rounded-[24px] bg-gradient-to-br from-[#E6CA9E] via-[#9E7745] to-[#E6CA9E] p-[1.5px] shadow-[0_32px_95px_-10px_rgba(0,0,0,0.96),0_0_55px_-18px_rgba(223,194,157,0.38)]">
                  {/* Deep Obsidian-Velvet Mat */}
                  <div className="relative rounded-[22.5px] bg-gradient-to-b from-[#191412] via-[#120E0C] to-[#0D0A09] p-2.5 sm:p-4 md:p-5">
                    {/* 4 Crisp Gold Corner Accents */}
                    <span className="pointer-events-none absolute top-2 left-2 sm:top-2.5 sm:left-2.5 h-3.5 w-3.5 border-t border-l border-[#DFC29D]/70 rounded-tl-[4px]" />
                    <span className="pointer-events-none absolute top-2 right-2 sm:top-2.5 sm:right-2.5 h-3.5 w-3.5 border-t border-r border-[#DFC29D]/70 rounded-tr-[4px]" />
                    <span className="pointer-events-none absolute bottom-2 left-2 sm:bottom-2.5 sm:left-2.5 h-3.5 w-3.5 border-b border-l border-[#DFC29D]/70 rounded-bl-[4px]" />
                    <span className="pointer-events-none absolute bottom-2 right-2 sm:bottom-2.5 sm:right-2.5 h-3.5 w-3.5 border-b border-r border-[#DFC29D]/70 rounded-br-[4px]" />

                    {/* Crisp Inner Gold Hairline hugging the un-tinted photo */}
                    <div className="rounded-[14px] ring-1 ring-[#DFC29D]/60 overflow-hidden bg-black shadow-[0_0_30px_rgba(0,0,0,0.9)]">
                      <FrameContent item={activeItem} />
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Right Recessed Side Photo */}
            {hasCarousel && nextItem && (
              <motion.button
                type="button"
                key={`next-${nextItem.code}-${currentIndex}`}
                onClick={() => goTo(nextItem, 1)}
                initial={{ opacity: 0, x: 30, scale: 0.72 }}
                animate={{ opacity: 0.42, x: 0, scale: 0.78 }}
                whileHover={{ opacity: 0.72, scale: 0.81 }}
                transition={{ duration: 0.45, ease: LUXURY_EASE }}
                aria-label={`Xem ${nextItem.title}`}
                className="hidden md:block absolute right-2 lg:right-8 z-10 cursor-pointer rounded-[20px] border border-[#C59B6D]/35 bg-[#120E0C] p-2 shadow-2xl brightness-50 hover:brightness-75 transition-[filter] duration-300 focus:outline-none"
              >
                <div className="rounded-[13px] overflow-hidden ring-1 ring-[#DFC29D]/25">
                  <FrameContent item={nextItem} isSide />
                </div>
              </motion.button>
            )}
          </div>

          {/* Minimalist Gold Indicator Dots */}
          {hasCarousel && albumItems.length <= 16 && (
            <div
              className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-full border border-[#C59B6D]/30 bg-[#14100E]/80 px-3.5 py-2 backdrop-blur-md"
              onClick={(e) => e.stopPropagation()}
            >
              {albumItems.map((it, idx) => {
                const isActive = idx === currentIndex;
                return (
                  <button
                    key={`${it.code}-${idx}`}
                    type="button"
                    onClick={() => goTo(it, idx > currentIndex ? 1 : -1)}
                    aria-label={`Chuyển đến ảnh ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "w-6 bg-[#E6CA9E]"
                        : "w-1.5 bg-[#C59B6D]/40 hover:bg-[#C59B6D]/80"
                    }`}
                  />
                );
              })}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
