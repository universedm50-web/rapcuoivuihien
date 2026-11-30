"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { useCms } from "@/context/CmsContext";
import { CurtainReveal, SplitTextReveal } from "../motion/MotionPrimitives";
import { EditorialMedia } from "../EditorialMedia";
import { LightboxModal, type LightboxItem } from "../LightboxModal";

export function CoreServicesSection() {
  const { cms } = useCms();
  const [activeLightbox, setActiveLightbox] = useState<LightboxItem | null>(null);

  return (
    <section
      id="nhom-dich-vu"
      className="relative py-10 lg:py-14 bg-[#FAF7F2]"
    >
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
          </p>
        </div>

        {/* 3 Large Full-Bleed Showcase Rows */}
        <div className="mt-12 space-y-8 lg:space-y-10">
          {cms.serviceGroups.map((group, idx) => {
            const groupServices = cms.services.filter((s) => s.groupId === group.id);
            const isReversed = idx % 2 === 1;

            return (
              <motion.article
                key={group.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.8, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="touch-luxury group grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-3xl border border-[#C59B6D]/35 bg-white/85 transition-all duration-500 hover:border-[#C59B6D] hover:shadow-[0_28px_60px_-20px_rgba(58,50,47,0.18)]"
              >
                {/* Large Edge-to-Edge Image Column (7/12 width on desktop) */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    setActiveLightbox({
                      code: `VH-NHOM-${group.number}`,
                      title: group.name,
                      subtitle: group.tagline,
                      imageUrl: group.previewImageUrl,
                      placeholderVariant: group.placeholderVariant,
                    })
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveLightbox({
                        code: `VH-NHOM-${group.number}`,
                        title: group.name,
                        subtitle: group.tagline,
                        imageUrl: group.previewImageUrl,
                        placeholderVariant: group.placeholderVariant,
                      });
                    }
                  }}
                  className={`relative lg:col-span-7 overflow-hidden cursor-pointer ${
                    isReversed ? "lg:order-2" : ""
                  }`}
                >
                  <CurtainReveal
                    delay={idx * 0.08}
                    className="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[440px] w-full"
                  >
                    <EditorialMedia
                      imageUrl={group.previewImageUrl}
                      alt={group.name}
                      variant={group.placeholderVariant}
                      caption={group.shortName}
                      className="h-full w-full transition-transform duration-700 group-hover:scale-105"
                    />
                  </CurtainReveal>

                  {/* Subtle corner pill */}
                  <div className="pointer-events-none absolute top-4 left-4 sm:top-6 sm:left-6 flex items-center gap-2.5 rounded-full border border-[#C59B6D]/45 bg-[#FAF7F2]/90 backdrop-blur-md px-4 py-1.5 shadow-sm">
                    <span className="font-display text-lg text-[#C59B6D] leading-none">
                      {group.number}
                    </span>
                    <span className="h-3 w-px bg-[#C59B6D]/40" />
                    <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#3A322F]">
                      {groupServices.length} hạng mục
                    </span>
                  </div>
                </div>

                {/* Editorial Content Column (5/12 width on desktop) */}
                <div
                  className={`lg:col-span-5 flex flex-col justify-between p-7 sm:p-9 lg:p-11 ${
                    isReversed ? "lg:order-1" : ""
                  }`}
                >
                  <div>
                    <div className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C59B6D]">
                      Nhóm Dịch Vụ {group.number}
                    </div>

                    <h3 className="mt-2.5 font-display text-2xl sm:text-3xl lg:text-[32px] leading-[1.2] text-[#3A322F] group-hover:text-[#A67E52] transition-colors">
                      {group.name}
                    </h3>

                    <p className="mt-2 font-editorial italic text-lg sm:text-xl text-[#C59B6D]">
                      {group.tagline}
                    </p>

                    <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#6E635E]">
                      {group.description}
                    </p>

                    {/* Live sub-services pills (auto-synced with Admin CMS) */}
                    <ul className="mt-6 flex flex-wrap gap-2">
                      {groupServices.length > 0
                        ? groupServices.map((svc) => (
                            <li key={svc.id}>
                              <Link
                                href={`/dich-vu/${svc.slug}`}
                                className="inline-block rounded-full bg-[#FAF7F2] border border-[#C59B6D]/30 px-3.5 py-1.5 text-xs text-[#3A322F]/90 hover:border-[#C59B6D] hover:bg-[#C59B6D]/12 transition-colors"
                              >
                                {svc.name}
                              </Link>
                            </li>
                          ))
                        : group.highlights.map((item) => (
                            <li
                              key={item}
                              className="rounded-full bg-[#FAF7F2] border border-[#C59B6D]/25 px-3.5 py-1.5 text-xs text-[#3A322F]/85"
                            >
                              {item}
                            </li>
                          ))}
                    </ul>
                  </div>

                  <div className="mt-8 pt-5 border-t border-[#C59B6D]/20">
                    <Link
                      href={`/dich-vu#${group.id}`}
                      className="inline-flex w-full items-center justify-between text-xs font-semibold uppercase tracking-[0.18em] text-[#3A322F] group-hover:text-[#C59B6D] transition-colors"
                    >
                      <span>Xem chi tiết dịch vụ</span>
                      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C59B6D]/45 bg-[#FAF7F2] group-hover:bg-[#C59B6D] group-hover:text-[#FAF7F2] transition-all duration-300">
                        <ArrowUpRight className="h-4 w-4" strokeWidth={1.7} />
                      </span>
                    </Link>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      <LightboxModal
        item={activeLightbox}
        items={cms.serviceGroups.map((g) => ({
          code: `VH-NHOM-${g.number}`,
          title: g.name,
          subtitle: g.tagline,
          imageUrl: g.previewImageUrl,
          placeholderVariant: g.placeholderVariant,
        }))}
        onSelectItem={setActiveLightbox}
        onClose={() => setActiveLightbox(null)}
      />
    </section>
  );
}
