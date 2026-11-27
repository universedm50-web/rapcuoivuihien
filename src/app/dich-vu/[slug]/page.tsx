"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Calculator,
  CheckCircle2,
  Expand,
  Layers,
  MessageCircle,
  Ruler,
  Wrench,
} from "lucide-react";
import { useCms } from "@/context/CmsContext";
import { buildZaloMessageUrl } from "@/lib/format";
import { CurtainReveal, MagneticButton, SplitTextReveal } from "@/components/motion/MotionPrimitives";
import { EditorialMedia } from "@/components/EditorialMedia";
import { LightboxModal, type LightboxItem } from "@/components/LightboxModal";

export default function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const { cms, addServiceToQuote } = useCms();
  const [lightbox, setLightbox] = useState<LightboxItem | null>(null);

  const service = cms.services.find((s) => s.slug === slug);

  if (!service) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center pt-28 px-5 text-center bg-[#FAF7F2]">
        <h1 className="font-display text-3xl text-[#3A322F]">Không tìm thấy hạng mục dịch vụ</h1>
        <Link
          href="/dich-vu"
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#C59B6D] px-6 py-3 text-sm font-medium text-[#3A322F] hover:bg-[#C59B6D] hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại danh mục dịch vụ
        </Link>
      </div>
    );
  }

  const group = cms.serviceGroups.find((g) => g.id === service.groupId);
  const crossSellServices = cms.services.filter((s) =>
    service.crossSellSlugs.includes(s.slug)
  );

  // Build album slots (featured + any extra uploaded images or curated sample views)
  const albumSlots = [
    {
      url: service.featuredImageUrl,
      label: `${service.name} — Phối cảnh tổng thể`,
      code: `VH-${service.id.slice(0, 4).toUpperCase()}-01`,
    },
    ...(service.galleryImages.length > 0
      ? service.galleryImages.map((url, idx) => ({
          url,
          label: `${service.name} — Góc thực tế ${idx + 2}`,
          code: `VH-${service.id.slice(0, 4).toUpperCase()}-0${idx + 2}`,
        }))
      : [
          {
            url: null,
            label: `${service.name} — Chi tiết chất liệu & ánh sáng`,
            code: `VH-${service.id.slice(0, 4).toUpperCase()}-02`,
          },
          {
            url: null,
            label: `${service.name} — Không gian bàn giao thực tế`,
            code: `VH-${service.id.slice(0, 4).toUpperCase()}-03`,
          },
        ]),
  ];

  const handleAddToEstimator = () => {
    addServiceToQuote(service.id);
    router.push(`/?add=${service.slug}#du-toan`);
  };

  const zaloHref = buildZaloMessageUrl(
    cms.brand.zaloPhone,
    `Chào Vui Hiền, mình muốn hỏi thêm mẫu và báo giá cho dịch vụ: ${service.name}.`
  );

  return (
    <div className="pt-28 pb-24 bg-[#FAF7F2]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Breadcrumb */}
        <div className="mb-8 flex flex-wrap items-center gap-2 text-xs text-[#6E635E]">
          <Link href="/" className="hover:text-[#C59B6D]">
            Trang chủ
          </Link>
          <span>/</span>
          <Link href="/dich-vu" className="hover:text-[#C59B6D]">
            Dịch vụ
          </Link>
          {group && (
            <>
              <span>/</span>
              <Link href={`/dich-vu#${group.id}`} className="hover:text-[#C59B6D]">
                {group.shortName}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-[#3A322F] font-medium">{service.name}</span>
        </div>

        {/* Main 2-Column Editorial Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* LEFT: Watermarked Real Album */}
          <div className="lg:col-span-7 space-y-4">
            <div
              onClick={() =>
                setLightbox({
                  code: albumSlots[0].code,
                  title: service.name,
                  description: service.fullDesc,
                  specs: service.dimensions,
                  imageUrl: albumSlots[0].url,
                  placeholderVariant: service.placeholderVariant,
                })
              }
              className="group relative cursor-pointer overflow-hidden rounded-3xl border border-[#C59B6D]/40"
            >
              <CurtainReveal className="aspect-[16/11] w-full">
                <EditorialMedia
                  imageUrl={albumSlots[0].url}
                  alt={albumSlots[0].label}
                  variant={service.placeholderVariant}
                  code={albumSlots[0].code}
                  caption={albumSlots[0].label}
                  showWatermark
                  className="h-full w-full transition-transform duration-700 group-hover:scale-105"
                />
              </CurtainReveal>
              <span className="absolute top-4 right-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-[#FAF7F2]/90 text-[#3A322F] group-hover:bg-[#C59B6D] group-hover:text-white transition-colors">
                <Expand className="h-4 w-4" />
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {albumSlots.slice(1, 3).map((slot) => (
                <div
                  key={slot.code}
                  onClick={() =>
                    setLightbox({
                      code: slot.code,
                      title: slot.label,
                      description: service.fullDesc,
                      imageUrl: slot.url,
                      placeholderVariant: service.placeholderVariant,
                    })
                  }
                  className="group relative cursor-pointer overflow-hidden rounded-2xl border border-[#C59B6D]/35"
                >
                  <div className="aspect-[4/3] w-full">
                    <EditorialMedia
                      imageUrl={slot.url}
                      alt={slot.label}
                      variant={service.placeholderVariant}
                      code={slot.code}
                      caption={slot.label}
                      compact
                      showWatermark
                      className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: Specifications & Conversion CTAs */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6 rounded-3xl border border-[#C59B6D]/40 bg-white/90 p-6 sm:p-8 shadow-sm">
            {group && (
              <span className="inline-block rounded-full border border-[#C59B6D]/45 bg-[#FAF7F2] px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-[#A67E52]">
                Nhóm {group.number} • {group.shortName}
              </span>
            )}

            <SplitTextReveal
              text={service.name}
              as="h1"
              immediate
              className="font-display text-3xl sm:text-4xl leading-snug text-[#3A322F]"
            />

            <div className="rounded-2xl border border-[#C59B6D]/35 bg-[#FAF7F2] p-4">
              <div className="text-[11px] uppercase tracking-[0.2em] text-[#6E635E]">
                Khoảng chi phí tham khảo
              </div>
              <div className="mt-1 font-display text-xl text-[#A67E52]">
                {service.priceDisplay}
              </div>
              <div className="mt-0.5 text-xs text-[#6E635E]">{service.unitLabel}</div>
            </div>

            <p className="text-sm leading-relaxed text-[#3A322F]/85">{service.fullDesc}</p>

            {/* Technical Specifications */}
            <div className="space-y-4 border-t border-[#C59B6D]/25 pt-5 text-sm">
              <div className="flex items-start gap-3">
                <Layers className="h-5 w-5 text-[#C59B6D] shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#3A322F]">
                    Chất liệu & Vật tư
                  </div>
                  <p className="mt-1 text-[#6E635E] leading-relaxed">{service.materials}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Ruler className="h-5 w-5 text-[#C59B6D] shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#3A322F]">
                    Kích thước & Quy mô
                  </div>
                  <p className="mt-1 text-[#6E635E] leading-relaxed">{service.dimensions}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Wrench className="h-5 w-5 text-[#C59B6D] shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#3A322F]">
                    Quy trình lắp đặt & Bàn giao
                  </div>
                  <p className="mt-1 text-[#6E635E] leading-relaxed">{service.setupProcess}</p>
                </div>
              </div>
            </div>

            {/* Dual Conversion CTAs */}
            <div className="pt-4 space-y-3">
              <MagneticButton
                onClick={handleAddToEstimator}
                className="w-full py-4 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em]"
              >
                <Calculator className="h-4 w-4" />
                Thêm vào bảng dự toán
              </MagneticButton>

              <a
                href={zaloHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full border border-[#3A322F] bg-[#3A322F] py-3.5 text-xs sm:text-sm font-medium uppercase tracking-[0.14em] text-[#FAF7F2] hover:bg-[#292321] transition-colors"
              >
                <MessageCircle className="h-4 w-4 text-[#DFC29D]" />
                Hỏi mẫu này qua Zalo
              </a>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#6E635E]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#C59B6D]" />
                Khảo sát mặt bằng tận nơi miễn phí • Thi công đúng mẫu 100%
              </div>
            </div>
          </div>
        </div>

        {/* Cross-Sell Section: Frequently Rented Together */}
        {crossSellServices.length > 0 && (
          <section className="mt-24 pt-16 border-t border-[#C59B6D]/30">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-xs uppercase tracking-[0.26em] text-[#C59B6D]">
                  Gợi Ý Kết Hợp Đồng Bộ (Cross-Sell)
                </span>
                <h2 className="mt-2 font-display text-3xl text-[#3A322F]">
                  Các Hạng Mục Thường Thuê Kèm
                </h2>
              </div>
              <Link
                href="/bao-gia"
                className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C59B6D] hover:underline"
              >
                Xem ưu đãi gói trọn gói →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {crossSellServices.map((cs) => (
                <Link
                  key={cs.id}
                  href={`/dich-vu/${cs.slug}`}
                  className="group rounded-3xl border border-[#C59B6D]/30 bg-white/85 p-5 hover:border-[#C59B6D] transition-all"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl">
                    <EditorialMedia
                      imageUrl={cs.featuredImageUrl}
                      alt={cs.name}
                      variant={cs.placeholderVariant}
                      caption={cs.name}
                      compact
                      className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="mt-4 font-display text-xl text-[#3A322F] group-hover:text-[#A67E52] transition-colors">
                    {cs.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#6E635E] line-clamp-2">{cs.shortDesc}</p>
                  <div className="mt-4 flex items-center justify-between text-xs font-semibold text-[#C59B6D]">
                    <span>{cs.priceDisplay.split("(")[0]}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      <LightboxModal item={lightbox} onClose={() => setLightbox(null)} />
    </div>
  );
}
