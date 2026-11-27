"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, MessageCircle, Sparkles, MapPin } from "lucide-react";
import { EditorialMedia } from "./EditorialMedia";
import { useCms } from "@/context/CmsContext";
import {
  buildZaloMessageUrl,
  COLOR_TONE_LABELS,
  SPACE_MODE_LABELS,
} from "@/lib/format";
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

export function LightboxModal({
  item,
  onClose,
}: {
  item: LightboxItem | null;
  onClose: () => void;
}) {
  const { cms } = useCms();

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, onClose]);

  const zaloMessage = item
    ? `Chào Vui Hiền, mình muốn nhận báo giá chi tiết cho mẫu ${item.code} — ${item.title}.`
    : "";

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1D1715]/88 backdrop-blur-md p-4 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-[#C59B6D]/45 bg-[#292321] text-[#FAF7F2] shadow-2xl"
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng cửa sổ xem ảnh"
              className="absolute top-4 right-4 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-[#C59B6D]/45 bg-[#292321]/80 text-[#FAF7F2] hover:bg-[#C59B6D] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Visual Stage */}
              <div className="md:col-span-7 aspect-[4/3] md:aspect-auto md:min-h-[460px] bg-[#1E1917]">
                <EditorialMedia
                  imageUrl={item.imageUrl}
                  alt={item.title}
                  variant={item.placeholderVariant ?? "day-tent"}
                  space={item.space}
                  tone={item.tone}
                  code={item.code}
                  caption={item.title}
                  mediaType={item.mediaType}
                  showWatermark
                  className="h-full w-full"
                />
              </div>

              {/* Editorial Info Panel */}
              <div className="md:col-span-5 flex flex-col justify-between p-6 sm:p-8 bg-[#292321]">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#C59B6D]/40 bg-[#3A322F] px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-[#DFC29D]">
                    <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
                    Mã mẫu: {item.code}
                  </div>

                  <h3 className="mt-4 font-display text-2xl leading-snug text-[#FAF7F2]">
                    {item.title}
                  </h3>

                  {item.subtitle && (
                    <p className="mt-1.5 font-editorial italic text-base text-[#DFC29D]">
                      {item.subtitle}
                    </p>
                  )}

                  {item.description && (
                    <p className="mt-4 text-sm leading-relaxed text-[#FAF7F2]/75">
                      {item.description}
                    </p>
                  )}

                  <div className="mt-5 space-y-2.5 border-t border-[#C59B6D]/25 pt-4 text-xs text-[#FAF7F2]/80">
                    {item.space && (
                      <div className="flex items-center justify-between">
                        <span className="text-[#FAF7F2]/55">Không gian:</span>
                        <span className="font-medium text-[#FAF7F2]">
                          {SPACE_MODE_LABELS[item.space]}
                        </span>
                      </div>
                    )}
                    {item.tone && COLOR_TONE_LABELS[item.tone] && (
                      <div className="flex items-center justify-between">
                        <span className="text-[#FAF7F2]/55">Tông màu chủ đạo:</span>
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#FAF7F2]">
                          <span
                            className="h-2.5 w-2.5 rounded-full border border-white/40"
                            style={{ backgroundColor: COLOR_TONE_LABELS[item.tone].swatch }}
                          />
                          {COLOR_TONE_LABELS[item.tone].label}
                        </span>
                      </div>
                    )}
                    {item.location && (
                      <div className="flex items-center gap-1.5 text-[#DFC29D]/90 pt-1">
                        <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                        <span>{item.location}</span>
                      </div>
                    )}
                    {item.specs && (
                      <p className="text-[#FAF7F2]/65 pt-1 leading-relaxed">{item.specs}</p>
                    )}
                  </div>
                </div>

                <div className="mt-7 space-y-2.5">
                  <a
                    href={buildZaloMessageUrl(cms.brand.zaloPhone, zaloMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-shimmer flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-medium text-[#FAF7F2]"
                  >
                    <MessageCircle className="h-4 w-4" strokeWidth={1.7} />
                    Báo giá mẫu này qua Zalo
                  </a>
                  <p className="text-center text-[11px] text-[#FAF7F2]/50">
                    Tự động kèm mã mẫu <strong className="text-[#DFC29D]">{item.code}</strong> khi nhắn Zalo
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
