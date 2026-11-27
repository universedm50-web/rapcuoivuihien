"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  DollarSign,
  Image as ImageIcon,
  Inbox,
  MessageCircle,
  Save,
  Settings,
  Trash2,
} from "lucide-react";
import { useCms } from "@/context/CmsContext";
import { buildZaloMessageUrl, formatMillions } from "@/lib/format";
import type { BrandSettings, HeroMedia, QuoteLead, ServiceItem } from "@/lib/types";
import { MediaSlotsManager } from "@/components/admin/MediaSlotsManager";

type AdminTab = "leads" | "media" | "pricing" | "brand";

export default function AdminCmsPage() {
  const { cms, refreshCms } = useCms();

  const [activeTab, setActiveTab] = useState<AdminTab>("media");
  const [toast, setToast] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Editable Brand & Hero state
  const [brandDraft, setBrandDraft] = useState<BrandSettings>(cms.brand);
  const [heroDraft, setHeroDraft] = useState<HeroMedia>(cms.hero);

  // Editable Service Pricing state
  const [servicesDraft, setServicesDraft] = useState<ServiceItem[]>(cms.services);

  useEffect(() => {
    setBrandDraft(cms.brand);
    setHeroDraft(cms.hero);
    setServicesDraft(cms.services);
  }, [cms.brand, cms.hero, cms.services]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const syncDraftsFromCms = () => {
    setBrandDraft(cms.brand);
    setHeroDraft(cms.hero);
    setServicesDraft(cms.services);
  };

  // Leads status update
  const updateLeadStatus = async (id: string, status: QuoteLead["status"]) => {
    const res = await fetch("/api/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      await refreshCms();
      showToast("Đã cập nhật trạng thái chăm sóc khách hàng.");
    }
  };

  const deleteLead = async (id: string) => {
    const res = await fetch(`/api/leads?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      await refreshCms();
      showToast("Đã xóa bản ghi yêu cầu.");
    }
  };

  const handleSavePricing = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/cms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ services: servicesDraft }),
      });
      if (res.ok) {
        await refreshCms();
        showToast("Đã cập nhật bảng đơn giá & đồng bộ ngay vào Công cụ Dự toán!");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBrand = async () => {
    setSaving(true);
    try {
      const normalizedRaw = brandDraft.hotline.replace(/\D/g, "");
      const updatedBrand: BrandSettings = {
        ...brandDraft,
        hotlineRaw: normalizedRaw || brandDraft.hotlineRaw,
        zaloUrl: `https://zalo.me/${brandDraft.zaloPhone.replace(/\D/g, "")}`,
      };
      const res = await fetch("/api/cms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brand: updatedBrand, hero: heroDraft }),
      });
      if (res.ok) {
        await refreshCms();
        showToast("Đã lưu Thông tin Thương hiệu, Hotline, Zalo & Bản đồ!");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F1EA] text-[#3A322F]">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#C59B6D]/40 bg-[#3A322F] text-[#FAF7F2]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-8 py-3.5">
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo-horizontal-dark.png"
              alt="Vui Hiền CMS"
              className="h-9 w-auto object-contain"
            />
            <span className="hidden sm:inline-block rounded-full border border-[#C59B6D]/50 bg-[#292321] px-3 py-0.5 text-[10px] uppercase tracking-[0.22em] text-[#DFC29D]">
              Admin CMS • Auto WebP & Watermark VH
            </span>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B6D]/50 px-4 py-1.5 text-xs font-medium text-[#DFC29D] hover:bg-[#C59B6D] hover:text-[#FAF7F2] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Xem Website Trực Tiếp
          </Link>
        </div>
      </header>

      {/* Toast Feedback */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-2xl border border-[#C59B6D] bg-[#3A322F] px-5 py-3.5 text-sm text-[#FAF7F2] shadow-2xl">
          <CheckCircle2 className="h-4 w-4 text-[#DFC29D]" />
          <span>{toast}</span>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2.5 pb-6 border-b border-[#C59B6D]/30">
          {[
            { id: "media" as const, label: "Quản lý Ảnh & Vị trí", icon: ImageIcon },
            { id: "leads" as const, label: `Khách đăng ký (${cms.leads.length})`, icon: Inbox },
            { id: "pricing" as const, label: "Đơn giá Dự toán", icon: DollarSign },
            { id: "brand" as const, label: "Hotline, Zalo & Thương hiệu", icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  syncDraftsFromCms();
                }}
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-all cursor-pointer ${
                  active
                    ? "border-[#C59B6D] bg-[#3A322F] text-[#FAF7F2] shadow-sm"
                    : "border-[#C59B6D]/40 bg-white text-[#3A322F] hover:border-[#C59B6D]"
                }`}
              >
                <Icon className="h-4 w-4 text-[#C59B6D]" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: PER-SLOT MEDIA MANAGER (Upload / Edit / Delete on every image slot) */}
        {activeTab === "media" && (
          <MediaSlotsManager cms={cms} onUpdated={refreshCms} showToast={showToast} />
        )}

        {/* TAB 2: LEADS MANAGEMENT */}
        {activeTab === "leads" && (
          <div className="mt-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-[#C59B6D]/35 bg-white p-5">
                <div className="text-xs uppercase tracking-[0.18em] text-[#6E635E]">
                  Tổng yêu cầu báo giá
                </div>
                <div className="mt-1 font-display text-3xl text-[#3A322F]">
                  {cms.leads.length}
                </div>
              </div>
              <div className="rounded-2xl border border-[#C59B6D]/35 bg-white p-5">
                <div className="text-xs uppercase tracking-[0.18em] text-[#6E635E]">
                  Yêu cầu mới chưa gọi
                </div>
                <div className="mt-1 font-display text-3xl text-[#C59B6D]">
                  {cms.leads.filter((l) => l.status === "new").length}
                </div>
              </div>
              <div className="rounded-2xl border border-[#C59B6D]/35 bg-white p-5">
                <div className="text-xs uppercase tracking-[0.18em] text-[#6E635E]">
                  Đã chốt hợp đồng
                </div>
                <div className="mt-1 font-display text-3xl text-emerald-700">
                  {cms.leads.filter((l) => l.status === "confirmed").length}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {cms.leads.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#C59B6D]/50 bg-white p-12 text-center text-sm text-[#6E635E]">
                  Chưa có khách hàng nào gửi dự toán. Hãy thử gửi một yêu cầu tại Trang chủ!
                </div>
              ) : (
                cms.leads.map((lead) => (
                  <div
                    key={lead.id}
                    className="rounded-2xl border border-[#C59B6D]/35 bg-white p-5 sm:p-6 shadow-xs"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="font-display text-xl text-[#3A322F]">
                            {lead.customerName}
                          </h3>
                          <span className="rounded-full bg-[#FAF7F2] border border-[#C59B6D]/40 px-3 py-0.5 text-xs font-semibold text-[#A67E52]">
                            {lead.phone}
                          </span>
                          {lead.selectedPackageName && (
                            <span className="rounded-full bg-[#3A322F] px-3 py-0.5 text-[11px] text-[#DFC29D]">
                              {lead.selectedPackageName}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#6E635E]">
                          <span>
                            Quy mô: <strong>{lead.tableCount} mâm</strong>
                          </span>
                          <span>
                            Ngày tiệc: <strong>{lead.eventDate || "Chưa chọn"}</strong>
                          </span>
                          <span>
                            Ngân sách dự toán:{" "}
                            <strong className="text-[#A67E52]">
                              {formatMillions(lead.estimatedMin)} –{" "}
                              {formatMillions(lead.estimatedMax)}
                            </strong>
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {lead.selectedServiceNames.map((name) => (
                            <span
                              key={name}
                              className="rounded-full bg-[#F5F1EA] px-2.5 py-0.5 text-[11px] text-[#3A322F]"
                            >
                              {name}
                            </span>
                          ))}
                        </div>

                        {lead.notes && (
                          <p className="text-xs italic text-[#6E635E] pt-1">
                            Ghi chú: “{lead.notes}”
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <select
                          value={lead.status}
                          onChange={(e) =>
                            updateLeadStatus(lead.id, e.target.value as QuoteLead["status"])
                          }
                          className="rounded-xl border border-[#C59B6D]/50 bg-[#FAF7F2] px-3 py-2 text-xs font-medium text-[#3A322F]"
                        >
                          <option value="new">Mới tiếp nhận</option>
                          <option value="contacted">Đang tư vấn</option>
                          <option value="confirmed">Đã chốt lịch</option>
                        </select>

                        <a
                          href={buildZaloMessageUrl(
                            lead.phone,
                            `Chào ${lead.customerName}, Vui Hiền đã nhận được bảng dự toán ${lead.tableCount} mâm của bạn. Mình gửi mẫu chi tiết nhé!`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#C59B6D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#A67E52]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Nhắn Zalo
                        </a>

                        <button
                          type="button"
                          onClick={() => deleteLead(lead.id)}
                          aria-label="Xóa yêu cầu"
                          className="rounded-xl border border-red-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: DYNAMIC PRICING & SMART QUOTE ESTIMATOR */}
        {activeTab === "pricing" && (
          <div className="mt-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#C59B6D]/40 bg-white p-5">
              <div>
                <h2 className="font-display text-2xl">
                  Cập Nhật Đơn Giá Công Cụ Dự Toán Tự Động
                </h2>
                <p className="text-xs text-[#6E635E] mt-1">
                  Mọi thay đổi tại đây sẽ tự động cập nhật khoảng ngân sách dự toán theo thời gian
                  thực trên toàn bộ website.
                </p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={handleSavePricing}
                className="btn-shimmer inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
              >
                <Save className="h-4 w-4" />
                {saving ? "Đang lưu..." : "Lưu Toàn Bộ Đơn Giá"}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {servicesDraft.map((svc, idx) => (
                <div
                  key={svc.id}
                  className="rounded-2xl border border-[#C59B6D]/35 bg-white p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg text-[#3A322F]">{svc.name}</h3>
                    <span className="rounded-full bg-[#FAF7F2] px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-[#A67E52]">
                      {svc.pricingMode === "per_table" ? "Theo mâm" : "Trọn gói"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <label className="space-y-1">
                      <span className="text-[#6E635E]">Giá cơ bản tối thiểu (₫)</span>
                      <input
                        type="number"
                        step={100000}
                        value={svc.basePriceMin}
                        onChange={(e) => {
                          const next = [...servicesDraft];
                          next[idx] = { ...svc, basePriceMin: Number(e.target.value) || 0 };
                          setServicesDraft(next);
                        }}
                        className="w-full rounded-lg border border-[#C59B6D]/40 px-3 py-2"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[#6E635E]">Giá cơ bản tối đa (₫)</span>
                      <input
                        type="number"
                        step={100000}
                        value={svc.basePriceMax}
                        onChange={(e) => {
                          const next = [...servicesDraft];
                          next[idx] = { ...svc, basePriceMax: Number(e.target.value) || 0 };
                          setServicesDraft(next);
                        }}
                        className="w-full rounded-lg border border-[#C59B6D]/40 px-3 py-2"
                      />
                    </label>

                    {svc.pricingMode === "per_table" && (
                      <>
                        <label className="space-y-1">
                          <span className="text-[#6E635E]">Đơn giá / mâm tối thiểu (₫)</span>
                          <input
                            type="number"
                            step={10000}
                            value={svc.perTablePriceMin}
                            onChange={(e) => {
                              const next = [...servicesDraft];
                              next[idx] = {
                                ...svc,
                                perTablePriceMin: Number(e.target.value) || 0,
                              };
                              setServicesDraft(next);
                            }}
                            className="w-full rounded-lg border border-[#C59B6D]/40 px-3 py-2"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-[#6E635E]">Đơn giá / mâm tối đa (₫)</span>
                          <input
                            type="number"
                            step={10000}
                            value={svc.perTablePriceMax}
                            onChange={(e) => {
                              const next = [...servicesDraft];
                              next[idx] = {
                                ...svc,
                                perTablePriceMax: Number(e.target.value) || 0,
                              };
                              setServicesDraft(next);
                            }}
                            className="w-full rounded-lg border border-[#C59B6D]/40 px-3 py-2"
                          />
                        </label>
                      </>
                    )}
                  </div>

                  <label className="block space-y-1 text-xs">
                    <span className="text-[#6E635E]">Dòng hiển thị giá trên trang Dịch vụ</span>
                    <input
                      type="text"
                      value={svc.priceDisplay}
                      onChange={(e) => {
                        const next = [...servicesDraft];
                        next[idx] = { ...svc, priceDisplay: e.target.value };
                        setServicesDraft(next);
                      }}
                      className="w-full rounded-lg border border-[#C59B6D]/40 px-3 py-2"
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: BRAND SETTINGS, HOTLINE, ZALO, ADDRESS & MAPS */}
        {activeTab === "brand" && (
          <div className="mt-8 rounded-3xl border border-[#C59B6D]/40 bg-white p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#C59B6D]/25 pb-5">
              <div>
                <h2 className="font-display text-2xl">
                  Cài Đặt Thông Tin Liên Hệ, Kho Bãi & Hero Trang Chủ
                </h2>
                <p className="text-xs text-[#6E635E] mt-1">
                  Cập nhật Hotline, số Zalo, địa chỉ kho và bản đồ Google Maps thật của Vui Hiền tại
                  đây.
                </p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveBrand}
                className="btn-shimmer inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
              >
                <Save className="h-4 w-4" />
                {saving ? "Đang lưu..." : "Lưu Cài Đặt"}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
              <label className="space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6E635E]">
                  Hotline hiển thị
                </span>
                <input
                  type="text"
                  value={brandDraft.hotline}
                  onChange={(e) => setBrandDraft({ ...brandDraft, hotline: e.target.value })}
                  className="w-full rounded-xl border border-[#C59B6D]/40 px-4 py-2.5"
                />
              </label>

              <label className="space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6E635E]">
                  Số điện thoại Zalo (dùng tạo link zalo.me)
                </span>
                <input
                  type="text"
                  value={brandDraft.zaloPhone}
                  onChange={(e) => setBrandDraft({ ...brandDraft, zaloPhone: e.target.value })}
                  className="w-full rounded-xl border border-[#C59B6D]/40 px-4 py-2.5"
                />
              </label>

              <label className="space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6E635E]">
                  Email nhận thông báo
                </span>
                <input
                  type="email"
                  value={brandDraft.email}
                  onChange={(e) => setBrandDraft({ ...brandDraft, email: e.target.value })}
                  className="w-full rounded-xl border border-[#C59B6D]/40 px-4 py-2.5"
                />
              </label>

              <label className="space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6E635E]">
                  Khung giờ tư vấn
                </span>
                <input
                  type="text"
                  value={brandDraft.workingHours}
                  onChange={(e) => setBrandDraft({ ...brandDraft, workingHours: e.target.value })}
                  className="w-full rounded-xl border border-[#C59B6D]/40 px-4 py-2.5"
                />
              </label>

              <label className="md:col-span-2 space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6E635E]">
                  Địa chỉ văn phòng
                </span>
                <input
                  type="text"
                  value={brandDraft.address}
                  onChange={(e) => setBrandDraft({ ...brandDraft, address: e.target.value })}
                  className="w-full rounded-xl border border-[#C59B6D]/40 px-4 py-2.5"
                />
              </label>

              <label className="md:col-span-2 space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6E635E]">
                  Địa chỉ kho vật tư & xưởng hoa
                </span>
                <input
                  type="text"
                  value={brandDraft.warehouseAddress}
                  onChange={(e) =>
                    setBrandDraft({ ...brandDraft, warehouseAddress: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#C59B6D]/40 px-4 py-2.5"
                />
              </label>

              <label className="md:col-span-2 space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6E635E]">
                  Đường dẫn nhúng Google Maps (Embed URL)
                </span>
                <input
                  type="url"
                  value={brandDraft.mapsEmbedUrl}
                  onChange={(e) => setBrandDraft({ ...brandDraft, mapsEmbedUrl: e.target.value })}
                  className="w-full rounded-xl border border-[#C59B6D]/40 px-4 py-2.5 text-xs"
                />
              </label>

              <label className="md:col-span-2 space-y-1.5 pt-3 border-t border-[#C59B6D]/25">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6E635E]">
                  Tiêu đề chính Hero (H1 Trang chủ)
                </span>
                <input
                  type="text"
                  value={heroDraft.headline}
                  onChange={(e) => setHeroDraft({ ...heroDraft, headline: e.target.value })}
                  className="w-full rounded-xl border border-[#C59B6D]/40 px-4 py-2.5"
                />
              </label>

              <label className="md:col-span-2 space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6E635E]">
                  Câu dẫn phụ Hero (Cormorant Garamond)
                </span>
                <textarea
                  rows={2}
                  value={heroDraft.subheadline}
                  onChange={(e) => setHeroDraft({ ...heroDraft, subheadline: e.target.value })}
                  className="w-full rounded-xl border border-[#C59B6D]/40 px-4 py-2.5"
                />
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
