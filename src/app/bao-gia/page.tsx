"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Crown, Sparkles } from "lucide-react";
import { useCms } from "@/context/CmsContext";
import { useSmoothScroll } from "@/components/motion/SmoothScrollProvider";
import { MagneticButton, SplitTextReveal } from "@/components/motion/MotionPrimitives";
import { SmartQuoteEstimator } from "@/components/SmartQuoteEstimator";

export default function PricingPage() {
  const { cms, selectPackageForQuote } = useCms();
  const { scrollToTarget } = useSmoothScroll();
  const [openAccordion, setOpenAccordion] = useState<string>(
    cms.individualPrices[0]?.id ?? "ind-cuoi-hoi"
  );
  const [chosenPkgId, setChosenPkgId] = useState<string | null>(null);

  const handleChoosePackage = (pkgId: string) => {
    selectPackageForQuote(pkgId);
    setChosenPkgId(pkgId);
    scrollToTarget("#du-toan-goi", -84);
  };

  return (
    <div className="pt-28 bg-[#FAF7F2]">
      {/* Page Header */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 pb-14">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.28em] text-[#C59B6D]">
            <Crown className="h-4 w-4" strokeWidth={1.5} />
            <span>Minh Bạch Ngân Sách — Không Chi Phí Ẩn</span>
          </div>
          <SplitTextReveal
            text="Các Gói Trọn Gói & Bảng Giá Thuê Lẻ"
            as="h1"
            immediate
            className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.12] text-[#3A322F]"
          />
          <p className="mt-4 font-editorial italic text-xl sm:text-2xl text-[#6E635E]">
            Bốn phân khúc trọn gói được thiết kế tối ưu cho từng quy mô mâm tiệc, kèm bảng giá thuê lẻ công khai và công cụ dự toán trực tiếp.
          </p>
        </div>

        {/* 4 Package Comparison Grid */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
          {cms.packages.map((pkg, idx) => (
            <motion.article
              key={pkg.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.75, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className={`relative flex flex-col justify-between rounded-3xl p-6 sm:p-7 transition-all duration-500 ${
                pkg.featured
                  ? "glass-luxury-strong border-2 border-[#C59B6D] shadow-[0_24px_60px_-20px_rgba(197,155,109,0.55)] xl:-translate-y-2"
                  : "border border-[#C59B6D]/35 bg-white/85 hover:border-[#C59B6D]"
              }`}
            >
              {pkg.badge && (
                <div
                  className={`absolute -top-3.5 left-6 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] ${
                    pkg.featured
                      ? "bg-[#C59B6D] text-[#FAF7F2] shadow-md"
                      : "bg-[#3A322F] text-[#DFC29D]"
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  {pkg.badge}
                </div>
              )}

              <div>
                <div className="text-[11px] uppercase tracking-[0.2em] text-[#C59B6D] mt-1">
                  Phù hợp {pkg.recommendedTables}
                </div>
                <h2 className="mt-2 font-display text-2xl text-[#3A322F]">{pkg.name}</h2>
                <p className="mt-1.5 font-editorial italic text-base text-[#6E635E]">
                  {pkg.subtitle}
                </p>

                <div className="my-6 py-4 border-y border-[#C59B6D]/25">
                  <div className="font-display text-3xl text-[#A67E52]">{pkg.priceLabel}</div>
                  <div className="mt-1 text-xs text-[#6E635E]">{pkg.priceNote}</div>
                </div>

                <ul className="space-y-3 text-sm text-[#3A322F]/85">
                  {pkg.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check
                        className="h-4 w-4 shrink-0 text-[#C59B6D] mt-0.5"
                        strokeWidth={2}
                      />
                      <span className="leading-snug">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-4">
                <MagneticButton
                  variant={pkg.featured ? "shimmer" : "dark"}
                  onClick={() => handleChoosePackage(pkg.id)}
                  className="w-full py-3.5 text-xs font-semibold uppercase tracking-[0.16em]"
                >
                  Chọn gói này
                </MagneticButton>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Accordion: Individual Rental Reference Prices */}
      <section className="py-20 bg-[#F4EEE4] border-y border-[#C59B6D]/30">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-medium uppercase tracking-[0.28em] text-[#C59B6D]">
              Thuê Lẻ Linh Hoạt
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl text-[#3A322F]">
              Bảng Giá Tham Khảo Các Hạng Mục Thuê Lẻ
            </h2>
            <p className="mt-2 font-editorial italic text-lg text-[#6E635E]">
              Nhấn mở từng nhóm để xem đơn giá chi tiết (đồng bộ theo dữ liệu quản trị Vui Hiền).
            </p>
          </div>

          <div className="space-y-4">
            {cms.individualPrices.map((group) => {
              const isOpen = openAccordion === group.id;
              return (
                <div
                  key={group.id}
                  className="overflow-hidden rounded-2xl border border-[#C59B6D]/40 bg-[#FAF7F2]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(isOpen ? "" : group.id)}
                    className="flex w-full items-center justify-between px-6 py-5 text-left cursor-pointer hover:bg-[#C59B6D]/5 transition-colors"
                  >
                    <span className="font-display text-lg sm:text-xl text-[#3A322F]">
                      {group.title}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 text-[#C59B6D] transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-[#C59B6D]/25 px-6 py-4 divide-y divide-[#C59B6D]/15">
                          {group.items.map((item) => (
                            <div
                              key={item.name}
                              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                            >
                              <div>
                                <div className="text-sm font-medium text-[#3A322F]">
                                  {item.name}
                                </div>
                                <div className="text-xs text-[#6E635E] mt-0.5">
                                  Đơn vị: {item.unit} • {item.note}
                                </div>
                              </div>
                              <div className="shrink-0 font-display text-base font-semibold text-[#A67E52]">
                                {item.priceRange}
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Direct Integration with Smart Quote Estimator */}
      <SmartQuoteEstimator id="du-toan-goi" initialPackageId={chosenPkgId} />
    </div>
  );
}
