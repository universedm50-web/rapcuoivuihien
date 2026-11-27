"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, Phone, Sparkles, X } from "lucide-react";
import { useCms } from "@/context/CmsContext";
import { useSmoothScroll } from "./motion/SmoothScrollProvider";
import { MagneticButton } from "./motion/MotionPrimitives";
import { ScrollProgressHairline } from "./motion/LuxuryEnhancements";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { cms } = useCms();
  const { scrollToTarget } = useSmoothScroll();

  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [pathname]);

  // Hide site header on Admin CMS
  if (pathname?.startsWith("/admin")) return null;

  const isHomeTop = pathname === "/" && !scrolled;

  const handleQuickQuote = () => {
    setMobileOpen(false);
    if (pathname === "/" || pathname === "/lien-he") {
      scrollToTarget("#du-toan", -84);
    } else {
      router.push("/#du-toan");
    }
  };

  const navItems = [
    { label: "Trang chủ", href: "/" },
    { label: "Dịch vụ", href: "/dich-vu", hasDropdown: true },
    { label: "Thư viện thực tế", href: "/thu-vien" },
    { label: "Gói & Báo giá", href: "/bao-gia" },
    { label: "Về Vui Hiền", href: "/ve-vui-hien" },
    { label: "Liên hệ", href: "/lien-he" },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? "py-2.5 bg-[#FAF7F2]/85 backdrop-blur-xl border-b border-[#C59B6D] shadow-[0_8px_30px_-12px_rgba(58,50,47,0.14)]"
            : isHomeTop
            ? "py-4 bg-[#FAF7F2]/88 backdrop-blur-md border-b border-[#C59B6D]/60"
            : "py-3.5 bg-[#FAF7F2]/92 backdrop-blur-xl border-b border-[#C59B6D]/75"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-8">
          {/* Left: Horizontal Light Logo (40-48px height per brand spec) */}
          <Link
            href="/"
            className="relative z-10 flex items-center shrink-0 focus:outline-none"
            aria-label="Rạp Cưới Vui Hiền — Trang chủ"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo-horizontal-light.png"
              alt="Vui Hiền — Tổ Chức Sự Kiện"
              className="h-10 sm:h-12 w-auto object-contain transition-transform duration-300 hover:scale-[1.02]"
            />
          </Link>

          {/* Center: Main Editorial Navigation */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Điều hướng chính">
            {navItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(item.href);

              if (item.hasDropdown) {
                return (
                  <div
                    key={item.href}
                    className="relative"
                    onMouseEnter={() => setDropdownOpen(true)}
                    onMouseLeave={() => setDropdownOpen(false)}
                  >
                    <Link
                      href={item.href}
                      className={`inline-flex items-center gap-1 py-2 text-[13px] font-medium tracking-wide transition-colors ${
                        active
                          ? "text-[#C59B6D]"
                          : "text-[#3A322F] hover:text-[#C59B6D]"
                      }`}
                    >
                      {item.label}
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-300 ${
                          dropdownOpen ? "rotate-180 text-[#C59B6D]" : ""
                        }`}
                        strokeWidth={1.6}
                      />
                    </Link>

                    <AnimatePresence>
                      {dropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                          className="absolute left-1/2 top-full -translate-x-1/2 pt-3 w-[340px]"
                        >
                          <div className="glass-luxury-strong rounded-2xl p-3 shadow-2xl">
                            <div className="px-3 py-1.5 text-[10px] uppercase tracking-[0.24em] text-[#C59B6D]">
                              3 Nhóm Dịch Vụ Cốt Lõi
                            </div>
                            <div className="mt-1 space-y-1">
                              {cms.serviceGroups.map((group) => (
                                <Link
                                  key={group.id}
                                  href={`/dich-vu#${group.id}`}
                                  className="group flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-[#C59B6D]/12"
                                >
                                  <span className="mt-0.5 font-display text-sm text-[#C59B6D]">
                                    {group.number}
                                  </span>
                                  <div>
                                    <div className="text-sm font-medium text-[#3A322F] group-hover:text-[#A67E52]">
                                      {group.name}
                                    </div>
                                    <div className="text-[11px] text-[#6E635E] line-clamp-1 mt-0.5">
                                      {group.highlights.slice(0, 3).join(" • ")}
                                    </div>
                                  </div>
                                </Link>
                              ))}
                            </div>
                            <div className="mt-2 border-t border-[#C59B6D]/25 pt-2 px-3 pb-1">
                              <Link
                                href="/dich-vu"
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C59B6D] hover:underline"
                              >
                                Xem toàn bộ 10+ hạng mục dịch vụ →
                              </Link>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-2 text-[13px] font-medium tracking-wide transition-colors ${
                    active ? "text-[#C59B6D]" : "text-[#3A322F] hover:text-[#C59B6D]"
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="header-active-underline"
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#C59B6D]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Shimmer/Magnetic Quick Quote CTA + Mobile Toggle */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <MagneticButton
                onClick={handleQuickQuote}
                className="px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em]"
              >
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.7} />
                Dự toán nhanh
              </MagneticButton>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Mở menu điều hướng"
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-full border border-[#C59B6D]/55 bg-[#FAF7F2] text-[#3A322F] cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        <ScrollProgressHairline />
      </header>

      {/* Mobile Luxury Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 lg:hidden bg-[#292321]/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-0 bottom-0 w-[84%] max-w-sm bg-[#FAF7F2] border-l border-[#C59B6D]/45 pt-24 pb-8 px-6 flex flex-col justify-between overflow-y-auto"
            >
              <div className="space-y-1 divide-y divide-[#C59B6D]/15">
                {navItems.map((item, idx) => {
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname?.startsWith(item.href);
                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.42,
                        delay: 0.08 + idx * 0.055,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="pt-1 first:pt-0"
                    >
                      <Link
                        href={item.href}
                        className={`touch-luxury block rounded-xl px-4 py-3 font-display text-xl transition-colors ${
                          active
                            ? "bg-[#C59B6D]/15 text-[#A67E52]"
                            : "text-[#3A322F] hover:bg-[#C59B6D]/10"
                        }`}
                      >
                        {item.label}
                      </Link>
                      {item.hasDropdown && (
                        <div className="pl-6 pb-2 space-y-1">
                          {cms.serviceGroups.map((g) => (
                            <Link
                              key={g.id}
                              href={`/dich-vu#${g.id}`}
                              className="block py-1.5 text-sm text-[#6E635E] hover:text-[#C59B6D]"
                            >
                              {g.number}. {g.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>

              <div className="mt-8 space-y-3 border-t border-[#C59B6D]/30 pt-6">
                <button
                  type="button"
                  onClick={handleQuickQuote}
                  className="btn-shimmer flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-xs font-semibold uppercase tracking-[0.16em]"
                >
                  <Sparkles className="h-4 w-4" />
                  Dự toán nhanh ngay
                </button>
                <a
                  href={`tel:${cms.brand.hotlineRaw}`}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-[#3A322F]/25 py-3 text-sm font-medium text-[#3A322F]"
                >
                  <Phone className="h-4 w-4 text-[#C59B6D]" />
                  Hotline: {cms.brand.hotline}
                </a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
