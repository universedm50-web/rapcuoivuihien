"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { useCms } from "@/context/CmsContext";
import { useSmoothScroll } from "../motion/SmoothScrollProvider";
import { CurtainReveal, SplitTextReveal } from "../motion/MotionPrimitives";
import { EditorialMedia } from "../EditorialMedia";
import type { ServiceGroup } from "@/lib/types";

export function CoreServicesSection() {
  const { cms } = useCms();
  const { isTouchDevice } = useSmoothScroll();
  const [hoveredGroup, setHoveredGroup] = useState<ServiceGroup | null>(null);

  // Smooth spring coordinates for Desktop-only Hover Preview floating card
  const cursorX = useMotionValue(-300);
  const cursorY = useMotionValue(-300);
  const springX = useSpring(cursorX, { stiffness: 220, damping: 24, mass: 0.45 });
  const springY = useSpring(cursorY, { stiffness: 220, damping: 24, mass: 0.45 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (isTouchDevice) return;
    cursorX.set(e.clientX + 28);
    cursorY.set(e.clientY - 110);
  };

  return (
    <section
      id="nhom-dich-vu"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoveredGroup(null)}
      className="relative py-24 lg:py-32 bg-[#FAF7F2]"
    >
      {/* Desktop-only Cursor-Following Hover Preview (automatically disabled on touch/mobile) */}
      {!isTouchDevice && (
        <AnimatePresence>
          {hoveredGroup && (
            <motion.div
              key={hoveredGroup.id}
              style={{ x: springX, y: springY }}
              initial={{ opacity: 0, scale: 0.86, rotate: -2 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.88, rotate: 2 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none fixed top-0 left-0 z-40 hidden lg:block w-[270px] overflow-hidden rounded-2xl border border-[#C59B6D]/70 bg-[#FAF7F2] p-2 shadow-2xl"
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl">
                <EditorialMedia
                  imageUrl={hoveredGroup.previewImageUrl}
                  alt={hoveredGroup.name}
                  variant={hoveredGroup.placeholderVariant}
                  caption={hoveredGroup.shortName}
                  compact
                  className="h-full w-full"
                />
              </div>
              <div className="px-2 pt-2 pb-1 flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#C59B6D]">
                  Nhóm {hoveredGroup.number}
                </span>
                <span className="font-editorial italic text-sm text-[#3A322F]">
                  Xem chi tiết →
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Section Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 border-b border-[#C59B6D]/30">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.28em] text-[#C59B6D]">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>Hệ Sinh Thái 10+ Hạng Mục</span>
            </div>
            <SplitTextReveal
              text="Ba Nhóm Dịch Vụ Cốt Lõi Cho Ngày Trọng Đại"
              as="h2"
              className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.15] text-[#3A322F]"
            />
          </div>
          <p className="font-editorial italic text-xl text-[#6E635E] max-w-md lg:text-right">
            Phân loại khoa học để gia đình dễ dàng lựa chọn trọn gói hoặc thuê lẻ theo đúng nhu cầu thực tế.
            {!isTouchDevice && (
              <span className="block not-italic font-body text-[11px] uppercase tracking-[0.18em] text-[#C59B6D] mt-2">
                Rê chuột vào từng thẻ để xem trước không gian mẫu
              </span>
            )}
          </p>
        </div>

        {/* 3 Large Editorial Cards */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-7">
          {cms.serviceGroups.map((group, idx) => (
            <motion.article
              key={group.id}
              onMouseEnter={() => !isTouchDevice && setHoveredGroup(group)}
              onMouseLeave={() => setHoveredGroup(null)}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.8, delay: idx * 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="touch-luxury group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#C59B6D]/35 bg-white/80 p-6 sm:p-7 transition-all duration-500 hover:border-[#C59B6D] hover:shadow-[0_24px_50px_-20px_rgba(58,50,47,0.16)]"
            >
              <div>
                {/* Top Number + Preview Visual */}
                <div className="flex items-center justify-between mb-5">
                  <span className="font-display text-4xl text-[#C59B6D]/75 group-hover:text-[#C59B6D] transition-colors">
                    {group.number}
                  </span>
                  <span className="rounded-full border border-[#C59B6D]/35 bg-[#FAF7F2] px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[#6E635E]">
                    {cms.services.filter((s) => s.groupId === group.id).length} hạng mục
                  </span>
                </div>

                <CurtainReveal delay={idx * 0.1} className="aspect-[16/10] w-full rounded-2xl">
                  <EditorialMedia
                    imageUrl={group.previewImageUrl}
                    alt={group.name}
                    variant={group.placeholderVariant}
                    caption={group.shortName}
                    className="h-full w-full transition-transform duration-700 group-hover:scale-105"
                  />
                </CurtainReveal>

                <h3 className="mt-6 font-display text-2xl text-[#3A322F] group-hover:text-[#A67E52] transition-colors">
                  {group.name}
                </h3>
                <p className="mt-1.5 font-editorial italic text-lg text-[#C59B6D]">
                  {group.tagline}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#6E635E]">
                  {group.description}
                </p>

                {/* Live sub-services pills (auto-synced with Admin CMS) */}
                <ul className="mt-5 flex flex-wrap gap-2">
                  {(() => {
                    const groupServices = cms.services.filter((s) => s.groupId === group.id);
                    if (groupServices.length > 0) {
                      return groupServices.map((svc) => (
                        <li key={svc.id}>
                          <Link
                            href={`/dich-vu/${svc.slug}`}
                            className="inline-block rounded-full bg-[#FAF7F2] border border-[#C59B6D]/30 px-3 py-1 text-xs text-[#3A322F]/90 hover:border-[#C59B6D] hover:bg-[#C59B6D]/12 transition-colors"
                          >
                            {svc.name}
                          </Link>
                        </li>
                      ));
                    }
                    return group.highlights.map((item) => (
                      <li
                        key={item}
                        className="rounded-full bg-[#FAF7F2] border border-[#C59B6D]/25 px-3 py-1 text-xs text-[#3A322F]/85"
                      >
                        {item}
                      </li>
                    ));
                  })()}
                </ul>
              </div>

              <div className="mt-7 pt-5 border-t border-[#C59B6D]/20">
                <Link
                  href={`/dich-vu#${group.id}`}
                  className="inline-flex w-full items-center justify-between text-xs font-semibold uppercase tracking-[0.18em] text-[#3A322F] group-hover:text-[#C59B6D] transition-colors"
                >
                  <span>Xem chi tiết dịch vụ</span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C59B6D]/45 bg-[#FAF7F2] group-hover:bg-[#C59B6D] group-hover:text-[#FAF7F2] transition-all duration-300">
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.7} />
                  </span>
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
