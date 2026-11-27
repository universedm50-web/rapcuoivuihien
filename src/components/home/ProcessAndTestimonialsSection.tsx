"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  HeartHandshake,
  MessageCircle,
  Palette,
  Quote,
  Star,
} from "lucide-react";
import { useCms } from "@/context/CmsContext";
import { buildZaloMessageUrl } from "@/lib/format";
import { SplitTextReveal } from "../motion/MotionPrimitives";
import { EditorialMedia } from "../EditorialMedia";

const PROCESS_STEPS = [
  {
    number: "01",
    title: "Tiếp nhận & Khảo sát",
    desc: "Lắng nghe quy mô mâm tiệc, tông màu yêu thích và trực tiếp đo đạc thực tế địa hình mặt bằng miễn phí.",
    icon: Compass,
  },
  {
    number: "02",
    title: "Lên concept & Dự toán",
    desc: "Chốt mẫu rạp voan, cổng hoa, ánh sáng và bảng dự toán chi tiết từng hạng mục — cam kết không phát sinh ẩn.",
    icon: Palette,
  },
  {
    number: "03",
    title: "Thi công đúng giờ – đúng mẫu",
    desc: "Đội ngũ kỹ thuật chuyên nghiệp lắp dựng chắc chắn, hoàn thiện trước giờ lễ 12–24 giờ đúng từng chi tiết duyệt.",
    icon: Clock,
  },
  {
    number: "04",
    title: "Đồng hành & Bàn giao",
    desc: "Trực chiến âm thanh, ánh sáng, pháo sáng xuyên suốt chương trình và thu dọn sạch sẽ mặt bằng sau tiệc.",
    icon: HeartHandshake,
  },
];

export function ProcessAndTestimonialsSection() {
  const { cms } = useCms();
  const sliderRef = useRef<HTMLDivElement>(null);
  const [activeTestimonialIdx, setActiveTestimonialIdx] = useState(0);

  const slideBy = (dir: -1 | 1) => {
    if (!sliderRef.current) return;
    sliderRef.current.scrollBy({ left: dir * 420, behavior: "smooth" });
  };

  const handleTestimonialScroll = () => {
    const el = sliderRef.current;
    if (!el) return;
    const cardW = el.firstElementChild?.getBoundingClientRect().width ?? 340;
    const idx = Math.round(el.scrollLeft / (cardW + 24));
    setActiveTestimonialIdx(Math.max(0, Math.min(cms.testimonials.length - 1, idx)));
  };

  const jumpToTestimonial = (idx: number) => {
    const el = sliderRef.current;
    if (!el) return;
    const cardW = el.firstElementChild?.getBoundingClientRect().width ?? 340;
    el.scrollTo({ left: idx * (cardW + 24), behavior: "smooth" });
    setActiveTestimonialIdx(idx);
  };

  return (
    <>
      {/* SECTION: 4-Step Accompaniment Process */}
      <section className="py-24 lg:py-32 bg-[#FAF7F2] border-t border-[#C59B6D]/25">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <span className="text-xs font-medium uppercase tracking-[0.28em] text-[#C59B6D]">
                Quy Trình Chuẩn Mực
              </span>
              <SplitTextReveal
                text="Bốn Bước Đồng Hành Trọn Vẹn An Tâm"
                as="h2"
                className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.15] text-[#3A322F]"
              />
            </div>

            <a
              href={buildZaloMessageUrl(
                cms.brand.zaloPhone,
                "Chào Vui Hiền, mình muốn nhận tư vấn quy trình khảo sát và đặt lịch rạp cưới."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex self-start lg:self-end items-center gap-2 rounded-full border border-[#C59B6D] bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#3A322F] hover:bg-[#C59B6D] hover:text-[#FAF7F2] transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-[#C59B6D] group-hover:text-current" strokeWidth={1.6} />
              Nhận tư vấn quy trình
            </a>
          </div>

          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Hairline connecting rule on desktop */}
            <div className="hidden lg:block pointer-events-none absolute top-11 left-12 right-12 h-[1px] bg-gradient-to-r from-[#C59B6D]/20 via-[#C59B6D]/60 to-[#C59B6D]/20" />

            {PROCESS_STEPS.map((step, idx) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.78,
                    delay: idx * 0.14,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="relative rounded-3xl border border-[#C59B6D]/30 bg-white/80 p-6 sm:p-7 hover:border-[#C59B6D] transition-colors"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C59B6D]/50 bg-[#FAF7F2] text-[#C59B6D]">
                      <Icon className="h-5 w-5" strokeWidth={1.35} />
                    </div>
                    <span className="font-display text-3xl text-[#C59B6D]/50">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="font-display text-xl text-[#3A322F]">{step.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#6E635E]">{step.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION: Family Testimonials (Blush Pink #D8A7A7 accents + Inertial Slider) */}
      <section className="py-24 lg:py-28 bg-[#FAF4F2] border-y border-[#D8A7A7]/35 overflow-hidden">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.28em] text-[#B87D7D]">
                <Quote className="h-4 w-4 text-[#D8A7A7]" strokeWidth={1.6} />
                <span>Cảm Nhận Từ Các Gia Đình</span>
              </div>
              <SplitTextReveal
                text="Niềm Tin Được Gửi Trao Trong Ngày Hạnh Phúc"
                as="h2"
                className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.15] text-[#3A322F]"
              />
            </div>

            <div className="hidden sm:flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => slideBy(-1)}
                aria-label="Xem đánh giá trước"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D8A7A7]/70 bg-white text-[#3A322F] hover:bg-[#D8A7A7] hover:text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => slideBy(1)}
                aria-label="Xem đánh giá tiếp theo"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D8A7A7]/70 bg-white text-[#3A322F] hover:bg-[#D8A7A7] hover:text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Smooth Inertial Swipe Slider (1-hand optimized on mobile with Center-Focus elevation) */}
          <div
            ref={sliderRef}
            onScroll={handleTestimonialScroll}
            className="flex gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-4 -mx-5 px-5 sm:mx-0 sm:px-0"
          >
            {cms.testimonials.map((t, idx) => {
              const isFocused = idx === activeTestimonialIdx;
              return (
                <motion.article
                  key={t.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.75, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className={`touch-luxury shrink-0 snap-center w-[86vw] sm:w-[430px] flex flex-col justify-between rounded-3xl border bg-white/92 p-6 sm:p-8 shadow-[0_14px_40px_-20px_rgba(216,167,167,0.5)] transition-all duration-400 ${
                    isFocused
                      ? "scale-100 opacity-100 border-[#C59B6D]/75 sm:border-[#D8A7A7]/50"
                      : "scale-[0.94] opacity-75 border-[#D8A7A7]/40 sm:scale-100 sm:opacity-100"
                  }`}
                >
                <div>
                  {/* Top couple header + stars */}
                  <div className="flex items-center gap-4 pb-5 border-b border-[#D8A7A7]/25">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[#D8A7A7]/70">
                      <EditorialMedia
                        imageUrl={t.avatarUrl}
                        alt={t.coupleName}
                        variant="couple"
                        compact
                        showWatermark={false}
                        caption={t.coupleName}
                        className="h-full w-full"
                      />
                    </div>
                    <div>
                      <h3 className="font-display text-lg text-[#3A322F]">{t.coupleName}</h3>
                      <p className="text-xs text-[#6E635E]">{t.eventTitle}</p>
                      <div className="mt-1 flex items-center gap-0.5 text-[#C59B6D]">
                        {Array.from({ length: t.rating }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Cormorant Garamond Italic Review Quote */}
                  <blockquote className="mt-5 font-editorial italic text-xl leading-relaxed text-[#3A322F]">
                    “{t.quote}”
                  </blockquote>
                </div>

                {/* Clickable Service Tags */}
                <div className="mt-6 pt-4 border-t border-[#D8A7A7]/25">
                  <div className="text-[10px] uppercase tracking-[0.2em] text-[#B87D7D] mb-2">
                    Hạng mục gia đình đã sử dụng:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {t.serviceTags.map((tag) => (
                      <Link
                        key={tag.slug}
                        href={`/dich-vu/${tag.slug}`}
                        className="rounded-full border border-[#D8A7A7]/60 bg-[#FAF4F2] px-3 py-1 text-xs font-medium text-[#3A322F] hover:border-[#C59B6D] hover:bg-[#D8A7A7]/25 transition-colors"
                      >
                        {tag.label} ↗
                      </Link>
                    ))}
                  </div>
                </div>
                </motion.article>
              );
            })}
          </div>

          {/* Mobile Blush & Champagne Pagination Dots */}
          <div className="flex sm:hidden items-center justify-center gap-2 mt-4">
            {cms.testimonials.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                onClick={() => jumpToTestimonial(idx)}
                aria-label={`Xem đánh giá ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === activeTestimonialIdx
                    ? "w-7 bg-[#C59B6D]"
                    : "w-2 bg-[#D8A7A7]/60"
                }`}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
