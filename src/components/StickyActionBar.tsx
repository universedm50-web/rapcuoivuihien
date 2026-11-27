"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";
import { useCms } from "@/context/CmsContext";
import { buildZaloMessageUrl } from "@/lib/format";

export function StickyActionBar() {
  const pathname = usePathname();
  const { cms } = useCms();

  if (pathname?.startsWith("/admin")) return null;

  const zaloHref = buildZaloMessageUrl(
    cms.brand.zaloPhone,
    "Chào Vui Hiền, mình muốn được tư vấn và nhận báo giá dịch vụ cưới hỏi / sự kiện."
  );

  return (
    <>
      {/* Desktop Floating Action Pill (Bottom Right) */}
      <div className="hidden sm:flex fixed bottom-6 right-6 z-40 flex-col gap-2.5">
        <a
          href={zaloHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat Zalo Vui Hiền"
          className="group flex items-center gap-2.5 rounded-full border border-[#C59B6D] bg-[#3A322F]/92 backdrop-blur-md pl-3.5 pr-5 py-2.5 text-xs font-medium tracking-wide text-[#FAF7F2] shadow-xl hover:bg-[#C59B6D] transition-all duration-300"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C59B6D] text-[#FAF7F2] group-hover:bg-[#FAF7F2] group-hover:text-[#3A322F] transition-colors">
            <MessageCircle className="h-4 w-4" strokeWidth={1.8} />
          </span>
          <span>Chat Zalo</span>
        </a>

        <a
          href={`tel:${cms.brand.hotlineRaw}`}
          aria-label={`Gọi ngay ${cms.brand.hotline}`}
          className="btn-shimmer group flex items-center gap-2.5 rounded-full border border-[#DFC29D]/60 pl-3.5 pr-5 py-2.5 text-xs font-semibold tracking-wide text-[#FAF7F2] shadow-xl"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FAF7F2]/20 text-[#FAF7F2]">
            <Phone className="h-4 w-4" strokeWidth={1.8} />
          </span>
          <span>Gọi ngay</span>
        </a>
      </div>

      {/* Mobile-First Floating Glass Pill Sticky Bar (Luxury iOS-style floating conversion pill) */}
      <div className="sm:hidden fixed bottom-3 left-3 right-3 z-40">
        <div className="glass-luxury-strong rounded-full p-1.5 shadow-[0_14px_38px_-8px_rgba(58,50,47,0.34)]">
          <div className="grid grid-cols-2 gap-2">
            <a
              href={`tel:${cms.brand.hotlineRaw}`}
              className="btn-shimmer touch-luxury flex items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold uppercase tracking-wider text-[#FAF7F2]"
            >
              <span className="animate-champagne-pulse flex h-6 w-6 items-center justify-center rounded-full bg-[#FAF7F2]/20">
                <Phone className="h-3.5 w-3.5" strokeWidth={1.9} />
              </span>
              Gọi ngay
            </a>
            <a
              href={zaloHref}
              target="_blank"
              rel="noopener noreferrer"
              className="touch-luxury flex items-center justify-center gap-2 rounded-full border border-[#C59B6D]/70 bg-[#3A322F] py-2.5 text-xs font-semibold uppercase tracking-wider text-[#FAF7F2]"
            >
              <MessageCircle className="h-4 w-4 text-[#DFC29D]" strokeWidth={1.8} />
              Chat Zalo
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
