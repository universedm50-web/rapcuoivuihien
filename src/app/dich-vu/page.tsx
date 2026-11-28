"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowUpRight, Calculator, Sparkles } from "lucide-react";
import { useCms } from "@/context/CmsContext";
import { useSmoothScroll } from "@/components/motion/SmoothScrollProvider";
import { CurtainReveal, SplitTextReveal } from "@/components/motion/MotionPrimitives";
import { EditorialMedia } from "@/components/EditorialMedia";
import type { ServiceGroupId, ServiceItem } from "@/lib/types";

export default function ServicesPage() {
  const { cms, addServiceToQuote } = useCms();
  const { scrollToTarget, isTouchDevice } = useSmoothScroll();
  const router = useRouter();
  const [activeGroup, setActiveGroup] = useState<ServiceGroupId>("cuoi-hoi");
  const [hoveredService, setHoveredService] = useState<ServiceItem | null>(null);

  const cursorX = useMotionValue(-300);
  const cursorY = useMotionValue(-300);
  const springX = useSpring(cursorX, { stiffness: 230, damping: 24, mass: 0.45 });
  const springY = useSpring(cursorY, { stiffness: 230, damping: 24, mass: 0.45 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isTouchDevice) return;
    cursorX.set(e.clientX + 26);
    cursorY.set(e.clientY - 105);
  };

  const handleAnchorClick = (groupId: ServiceGroupId) => {
    setActiveGroup(groupId);
    scrollToTarget(`#${groupId}`, -148);
  };

  const handleAddToEstimator = (svc: ServiceItem) => {
    addServiceToQuote(svc.id);
    router.push(`/?add=${svc.slug}#du-toan`);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoveredService(null)}
      className="pt-28 pb-24 bg-[#FAF7F2]"
    >
      {/* Desktop-only Hover Preview Floating Frame */}
      {!isTouchDevice && (
        <AnimatePresence>
          {hoveredService && (
            <motion.div
              key={hoveredService.id}
              style={{ x: springX, y: springY }}
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.88 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none fixed top-0 left-0 z-40 hidden lg:block w-[250px] overflow-hidden rounded-2xl border border-[#C59B6D]/75 bg-[#FAF7F2] p-2 shadow-2xl"
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl">
                <EditorialMedia
                  imageUrl={hoveredService.featuredImageUrl}
                  alt={hoveredService.name}
                  variant={hoveredService.placeholderVariant}
                  caption={hoveredService.name}
                  compact
                  className="h-full w-full"
                />
              </div>
              <div className="px-2 pt-2 pb-1 text-[11px] font-medium text-[#A67E52] truncate">
                Giá tham khảo: xxx.xxx ₫
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Editorial Page Header */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 pb-12">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.28em] text-[#C59B6D]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Danh Mục 10+ Hạng Mục Chuyên Sâu</span>
          </div>
          <SplitTextReveal
            text="Dịch Vụ Cưới Hỏi & Sự Kiện Vui Hiền"
            as="h1"
            immediate
            className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.12] text-[#3A322F]"
          />
          <p className="mt-4 font-editorial italic text-xl sm:text-2xl text-[#6E635E]">
            Được chia thành 03 phân khu trực quan giúp gia đình dễ dàng lựa chọn trọn gói đồng bộ hoặc thuê lẻ từng hạng mục.
          </p>
        </div>
      </section>

      {/* Sticky Anchor Tabs for 3 Core Groups */}
      <div className="sticky top-[62px] sm:top-[70px] z-30 border-y border-[#C59B6D]/35 bg-[#FAF7F2]/92 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-3 flex items-center gap-2.5 overflow-x-auto no-scrollbar">
          {cms.serviceGroups.map((group) => {
            const isActive = activeGroup === group.id;
            return (
              <button
                key={group.id}
                type="button"
                onClick={() => handleAnchorClick(group.id)}
                className={`shrink-0 inline-flex items-center gap-2 rounded-full border px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-all cursor-pointer ${
                  isActive
                    ? "border-[#C59B6D] bg-[#3A322F] text-[#FAF7F2]"
                    : "border-[#C59B6D]/40 bg-white text-[#3A322F] hover:border-[#C59B6D]"
                }`}
              >
                <span className="font-display text-[#C59B6D]">{group.number}</span>
                <span>{group.shortName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grouped Editorial Grids */}
      <div className="mx-auto max-w-7xl px-5 sm:px-8 mt-14 space-y-24">
        {cms.serviceGroups.map((group) => {
          const items = cms.services.filter((s) => s.groupId === group.id);

          return (
            <section key={group.id} id={group.id} className="scroll-mt-36">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#C59B6D]/30">
                <div>
                  <span className="font-display text-sm tracking-[0.2em] text-[#C59B6D]">
                    NHÓM {group.number}
                  </span>
                  <h2 className="mt-1 font-display text-3xl sm:text-4xl text-[#3A322F]">
                    {group.name}
                  </h2>
                  <p className="mt-2 font-editorial italic text-xl text-[#6E635E]">
                    {group.tagline}
                  </p>
                </div>
                <p className="text-sm text-[#6E635E] max-w-md">{group.description}</p>
              </div>

              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {items.map((svc, idx) => (
                  <article
                    key={svc.id}
                    onMouseEnter={() => !isTouchDevice && setHoveredService(svc)}
                    onMouseLeave={() => setHoveredService(null)}
                    className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#C59B6D]/30 bg-white/85 p-5 transition-all duration-500 hover:border-[#C59B6D] hover:shadow-[0_20px_45px_-20px_rgba(58,50,47,0.18)]"
                  >
                    <div>
                      <Link href={`/dich-vu/${svc.slug}`} className="block">
                        <CurtainReveal
                          delay={idx * 0.06}
                          className="aspect-[16/11] w-full rounded-2xl"
                        >
                          <EditorialMedia
                            imageUrl={svc.featuredImageUrl}
                            alt={svc.name}
                            variant={svc.placeholderVariant}
                            caption={svc.name}
                            showWatermark
                            className="h-full w-full transition-transform duration-700 group-hover:scale-105"
                          />
                        </CurtainReveal>
                      </Link>

                      <div className="mt-5 flex items-center justify-between gap-2">
                        <span className="text-[11px] uppercase tracking-[0.18em] text-[#C59B6D]">
                          {svc.unitLabel}
                        </span>
                        {svc.popular && (
                          <span className="rounded-full bg-[#C59B6D]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#A67E52]">
                            Ưa chuộng
                          </span>
                        )}
                      </div>

                      <Link href={`/dich-vu/${svc.slug}`}>
                        <h3 className="mt-2 font-display text-2xl text-[#3A322F] group-hover:text-[#A67E52] transition-colors leading-snug">
                          {svc.name}
                        </h3>
                      </Link>

                      <p className="mt-2.5 text-sm leading-relaxed text-[#6E635E]">
                        {svc.shortDesc}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#C59B6D]/20 space-y-3">
                      <div className="text-xs font-semibold text-[#3A322F]">
                        Giá tham khảo: xxx.xxx ₫
                      </div>

                      <div className="flex items-center gap-2.5">
                        <Link
                          href={`/dich-vu/${svc.slug}`}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#3A322F]/25 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#3A322F] hover:border-[#C59B6D] hover:text-[#A67E52] transition-colors"
                        >
                          Chi tiết
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleAddToEstimator(svc)}
                          className="btn-shimmer inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold tracking-wide cursor-pointer"
                        >
                          <Calculator className="h-3.5 w-3.5" />
                          + Dự toán
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
