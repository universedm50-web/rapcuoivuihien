"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, Mail, MapPin, MessageCircle, Phone, Settings, Warehouse } from "lucide-react";
import { useCms } from "@/context/CmsContext";
import { buildZaloMessageUrl } from "@/lib/format";

export function Footer() {
  const pathname = usePathname();
  const { cms } = useCms();

  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="bg-[#3A322F] text-[#FAF7F2] border-t border-[#C59B6D]/40">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-16 pb-24 sm:pb-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 pb-12 border-b border-[#C59B6D]/25">
          {/* Column 1: Brand Light-on-Dark Horizontal Logo */}
          <div className="md:col-span-5 space-y-5">
            <Link href="/" className="inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/logo-horizontal-dark.png"
                alt="Vui Hiền — Tổ Chức Sự Kiện"
                className="h-14 sm:h-16 w-auto object-contain"
              />
            </Link>
            <p className="font-editorial italic text-xl text-[#DFC29D] leading-relaxed max-w-md">
              “Người bạn đồng hành tận tâm kiến tạo không gian cưới hỏi và sự kiện sang trọng, đúng giờ và trọn vẹn cảm xúc.”
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={`tel:${cms.brand.hotlineRaw}`}
                className="inline-flex items-center gap-2 rounded-full border border-[#C59B6D]/50 bg-[#292321] px-4 py-2 text-xs font-medium text-[#FAF7F2] hover:border-[#C59B6D] hover:text-[#DFC29D] transition-colors"
              >
                <Phone className="h-3.5 w-3.5 text-[#C59B6D]" />
                {cms.brand.hotline}
              </a>
              <a
                href={buildZaloMessageUrl(
                  cms.brand.zaloPhone,
                  "Chào Vui Hiền, mình cần tư vấn dịch vụ rạp cưới & sự kiện."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#C59B6D]/50 bg-[#C59B6D]/15 px-4 py-2 text-xs font-medium text-[#DFC29D] hover:bg-[#C59B6D] hover:text-[#FAF7F2] transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Chat Zalo Vui Hiền
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.24em] text-[#C59B6D]">
              Khám Phá Nhanh
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FAF7F2]/80">
              <li>
                <Link href="/dich-vu#cuoi-hoi" className="hover:text-[#DFC29D] transition-colors">
                  Cưới hỏi trọn gói (Rạp, Cổng, Gia tiên)
                </Link>
              </li>
              <li>
                <Link href="/dich-vu#am-thanh-san-khau" className="hover:text-[#DFC29D] transition-colors">
                  Âm thanh, Ánh sáng & Sân khấu
                </Link>
              </li>
              <li>
                <Link href="/dich-vu#sinh-nhat-su-kien" className="hover:text-[#DFC29D] transition-colors">
                  Sinh nhật, Bánh & Sự kiện
                </Link>
              </li>
              <li>
                <Link href="/thu-vien" className="hover:text-[#DFC29D] transition-colors">
                  Thư viện thực tế & Before/After
                </Link>
              </li>
              <li>
                <Link href="/bao-gia" className="hover:text-[#DFC29D] transition-colors">
                  Bảng gói trọn gói & Giá thuê lẻ
                </Link>
              </li>
              <li>
                <Link href="/ve-vui-hien" className="hover:text-[#DFC29D] transition-colors">
                  Về thương hiệu Vui Hiền
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Warehouse & Direct Contact */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.24em] text-[#C59B6D]">
              Văn Phòng & Kho Vật Tư
            </h3>
            <ul className="space-y-3 text-sm text-[#FAF7F2]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#C59B6D] shrink-0 mt-1" strokeWidth={1.5} />
                <span>{cms.brand.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Warehouse className="h-4 w-4 text-[#C59B6D] shrink-0 mt-1" strokeWidth={1.5} />
                <span>{cms.brand.warehouseAddress}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-[#C59B6D] shrink-0 mt-1" strokeWidth={1.5} />
                <span>{cms.brand.workingHours}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#C59B6D] shrink-0" strokeWidth={1.5} />
                <a href={`mailto:${cms.brand.email}`} className="hover:text-[#DFC29D]">
                  {cms.brand.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright + Admin CMS shortcut */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FAF7F2]/55">
          <p>
            © {new Date().getFullYear()} Rạp Cưới & Tổ Chức Sự Kiện Vui Hiền. Bản quyền hình ảnh được bảo vệ bởi Watermark VH.
          </p>
          <div className="flex items-center gap-5">
            <a
              href={cms.brand.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#DFC29D] transition-colors"
            >
              Facebook
            </a>
            <a
              href={cms.brand.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#DFC29D] transition-colors"
            >
              TikTok
            </a>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B6D]/35 px-3 py-1 text-[#DFC29D] hover:bg-[#C59B6D]/15 transition-colors"
            >
              <Settings className="h-3 w-3" />
              Quản trị CMS
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
