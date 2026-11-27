"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Warehouse,
} from "lucide-react";
import { useCms } from "@/context/CmsContext";
import { buildZaloMessageUrl } from "@/lib/format";
import { SplitTextReveal } from "@/components/motion/MotionPrimitives";
import { SmartQuoteEstimator } from "@/components/SmartQuoteEstimator";

function ContactEstimatorWrapper() {
  const params = useSearchParams();
  return (
    <SmartQuoteEstimator
      id="du-toan"
      initialPackageId={params.get("package")}
      initialServiceSlugOrId={params.get("add")}
      showNotesField
      compactHeader
    />
  );
}

export default function ContactPage() {
  const { cms } = useCms();

  return (
    <div className="pt-28 bg-[#FAF7F2]">
      {/* Top Direct Contact Info & Map */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 pb-16">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.28em] text-[#C59B6D]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Tư Vấn Trực Tiếp & Khảo Sát Tận Nơi</span>
          </div>
          <SplitTextReveal
            text="Liên Hệ & Đặt Lịch Khảo Sát Mặt Bằng"
            as="h1"
            immediate
            className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.12] text-[#3A322F]"
          />
          <p className="mt-4 font-editorial italic text-xl sm:text-2xl text-[#6E635E]">
            Ghé thăm trực tiếp kho vật tư để xem mẫu vải voan, hoa lụa, ghế Tiffany hoặc gửi yêu cầu dự toán để chuyên viên gọi lại ngay.
          </p>
        </div>

        {/* Contact Info + Embedded Google Maps */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Direct Contact Card */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl border border-[#C59B6D]/45 bg-[#3A322F] p-7 sm:p-9 text-[#FAF7F2] shadow-lg">
            <div className="space-y-6">
              <div>
                <span className="text-[11px] uppercase tracking-[0.24em] text-[#DFC29D]">
                  Kênh Kết Nối Nhanh Nhất
                </span>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl">
                  {cms.brand.brandName} — {cms.brand.tagline}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={`tel:${cms.brand.hotlineRaw}`}
                  className="btn-shimmer flex items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-semibold text-[#FAF7F2]"
                >
                  <Phone className="h-4 w-4" />
                  {cms.brand.hotline}
                </a>
                <a
                  href={buildZaloMessageUrl(
                    cms.brand.zaloPhone,
                    "Chào Vui Hiền, mình muốn đặt lịch khảo sát mặt bằng và tư vấn dịch vụ."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-2xl border border-[#C59B6D] bg-[#292321] px-4 py-3.5 text-sm font-medium text-[#DFC29D] hover:bg-[#C59B6D] hover:text-[#FAF7F2] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat Zalo Ngay
                </a>
              </div>

              <div className="space-y-4 border-t border-[#C59B6D]/25 pt-5 text-sm text-[#FAF7F2]/85">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-[#C59B6D] shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <div className="text-xs uppercase tracking-[0.16em] text-[#DFC29D]">
                      Văn phòng tiếp khách
                    </div>
                    <p className="mt-0.5 leading-relaxed">{cms.brand.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Warehouse className="h-5 w-5 text-[#C59B6D] shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <div className="text-xs uppercase tracking-[0.16em] text-[#DFC29D]">
                      Kho vật tư & Xưởng hoa
                    </div>
                    <p className="mt-0.5 leading-relaxed">{cms.brand.warehouseAddress}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-[#C59B6D] shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <div className="text-xs uppercase tracking-[0.16em] text-[#DFC29D]">
                      Khung giờ tư vấn
                    </div>
                    <p className="mt-0.5">{cms.brand.workingHours}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-[#C59B6D] shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <div className="text-xs uppercase tracking-[0.16em] text-[#DFC29D]">
                      Email tiếp nhận hồ sơ
                    </div>
                    <a href={`mailto:${cms.brand.email}`} className="mt-0.5 block hover:text-[#DFC29D]">
                      {cms.brand.email}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <a
              href={cms.brand.mapsDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-full border border-[#C59B6D]/55 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#DFC29D] hover:bg-[#C59B6D] hover:text-[#FAF7F2] transition-colors"
            >
              Mở chỉ đường trên Google Maps
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Embedded Google Maps */}
          <div className="lg:col-span-7 overflow-hidden rounded-3xl border border-[#C59B6D]/45 bg-[#EAE3D7] min-h-[380px] lg:min-h-[480px] relative shadow-sm">
            <iframe
              title="Bản đồ định vị Kho & Văn phòng Rạp Cưới Vui Hiền"
              src={cms.brand.mapsEmbedUrl}
              className="h-full w-full min-h-[380px] lg:min-h-[480px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>

      {/* Embedded Smart Quote Estimator with Date & Notes */}
      <div className="border-t border-[#C59B6D]/30 pt-10">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 mb-2">
          <span className="text-xs font-medium uppercase tracking-[0.28em] text-[#C59B6D]">
            Gửi Yêu Cầu Dự Toán & Đặt Lịch Khảo Sát
          </span>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl text-[#3A322F]">
            Công Cụ Dự Toán Tự Động & Ghi Chú Mặt Bằng
          </h2>
        </div>
        <Suspense fallback={<div className="py-16" />}>
          <ContactEstimatorWrapper />
        </Suspense>
      </div>
    </div>
  );
}
