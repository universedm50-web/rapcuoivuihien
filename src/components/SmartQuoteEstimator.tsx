"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calculator,
  Calendar,
  Check,
  CheckCircle2,
  MessageCircle,
  Phone,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useCms } from "@/context/CmsContext";
import { buildZaloMessageUrl, formatMillions, formatVnd } from "@/lib/format";
import { MagneticButton, SplitTextReveal } from "./motion/MotionPrimitives";

interface SmartQuoteEstimatorProps {
  id?: string;
  initialServiceSlugOrId?: string | null;
  initialPackageId?: string | null;
  showNotesField?: boolean;
  compactHeader?: boolean;
}

export function SmartQuoteEstimator({
  id = "du-toan",
  initialServiceSlugOrId,
  initialPackageId,
  showNotesField = false,
  compactHeader = false,
}: SmartQuoteEstimatorProps) {
  const { cms, preselectedServices, preselectedPackage, refreshCms } = useCms();

  const [selectedIds, setSelectedIds] = useState<string[]>([
    "rap-cuoi",
    "cong-cuoi",
    "ban-ghe",
  ]);
  const [activePackageName, setActivePackageName] = useState<string | undefined>(undefined);
  const [tableCount, setTableCount] = useState<number>(30);
  const [eventDate, setEventDate] = useState<string>("");
  const [customerName, setCustomerName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [notes, setNotes] = useState<string>("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedModal, setSubmittedModal] = useState<{
    name: string;
    phone: string;
    min: number;
    max: number;
    items: string[];
    tables: number;
    date: string;
  } | null>(null);

  // Sync context preselection (from Services "Thêm vào bảng dự toán" or Packages "Chọn gói này")
  useEffect(() => {
    if (preselectedServices.length > 0) {
      setSelectedIds(preselectedServices);
      setActivePackageName(preselectedPackage ?? undefined);
    }
  }, [preselectedServices, preselectedPackage]);

  // Sync URL query props if passed
  useEffect(() => {
    if (initialPackageId) {
      const pkg = cms.packages.find((p) => p.id === initialPackageId);
      if (pkg) {
        setSelectedIds(pkg.includedServiceIds);
        setActivePackageName(pkg.name);
      }
    } else if (initialServiceSlugOrId) {
      const svc = cms.services.find(
        (s) => s.id === initialServiceSlugOrId || s.slug === initialServiceSlugOrId
      );
      if (svc) {
        setSelectedIds((prev) => (prev.includes(svc.id) ? prev : [...prev, svc.id]));
      }
    }
  }, [initialPackageId, initialServiceSlugOrId, cms.packages, cms.services]);

  const toggleService = (svcId: string) => {
    setActivePackageName(undefined);
    setSelectedIds((prev) =>
      prev.includes(svcId) ? prev.filter((item) => item !== svcId) : [...prev, svcId]
    );
  };

  const applyPackagePreset = (pkgId: string) => {
    const pkg = cms.packages.find((p) => p.id === pkgId);
    if (!pkg) return;
    setSelectedIds(pkg.includedServiceIds);
    setActivePackageName(pkg.name);
    if (pkg.id === "co-ban") setTableCount(20);
    else if (pkg.id === "tieu-chuan") setTableCount(30);
    else if (pkg.id === "cao-cap") setTableCount(40);
    else if (pkg.id === "vip") setTableCount(60);
  };

  const calculation = useMemo(() => {
    let minTotal = 0;
    let maxTotal = 0;
    const selectedServices = cms.services.filter((s) => selectedIds.includes(s.id));

    for (const svc of selectedServices) {
      if (svc.pricingMode === "per_table") {
        minTotal += svc.basePriceMin + svc.perTablePriceMin * tableCount;
        maxTotal += svc.basePriceMax + svc.perTablePriceMax * tableCount;
      } else {
        minTotal += svc.basePriceMin;
        maxTotal += svc.basePriceMax;
      }
    }

    // Subtle package discount estimate when choosing 5+ items together
    const bundleDiscount = selectedServices.length >= 5 ? 0.94 : 1;
    return {
      min: Math.round((minTotal * bundleDiscount) / 100000) * 100000,
      max: Math.round((maxTotal * bundleDiscount) / 100000) * 100000,
      hasBundleDiscount: selectedServices.length >= 5,
      selectedServices,
    };
  }, [cms.services, selectedIds, tableCount]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (calculation.selectedServices.length === 0) {
      setErrorMsg("Vui lòng tích chọn ít nhất 01 hạng mục dịch vụ để dự toán.");
      return;
    }
    if (!customerName.trim() || !phone.trim()) {
      setErrorMsg("Vui lòng nhập Họ tên và Số điện thoại / Zalo để nhận bảng báo giá chi tiết.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          eventDate,
          tableCount,
          selectedServiceIds: calculation.selectedServices.map((s) => s.id),
          selectedServiceNames: calculation.selectedServices.map((s) => s.name),
          selectedPackageName: activePackageName,
          estimatedMin: calculation.min,
          estimatedMax: calculation.max,
          notes: notes.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Không thể gửi yêu cầu lúc này. Vui lòng thử lại.");
        return;
      }

      setSubmittedModal({
        name: customerName.trim(),
        phone: phone.trim(),
        min: calculation.min,
        max: calculation.max,
        items: calculation.selectedServices.map((s) => s.name),
        tables: tableCount,
        date: eventDate || "Chưa chốt ngày",
      });
      setCustomerName("");
      setPhone("");
      setNotes("");
      refreshCms();
    } catch {
      setErrorMsg("Lỗi kết nối máy chủ. Bạn có thể gọi trực tiếp Hotline hoặc nhắn Zalo Vui Hiền.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id={id}
      className="relative py-20 lg:py-28 bg-gradient-to-b from-[#FAF7F2] via-[#F4EEE4] to-[#FAF7F2]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {!compactHeader && (
          <div className="mb-12 lg:mb-16 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.28em] text-[#C59B6D]">
              <Calculator className="h-4 w-4" strokeWidth={1.5} />
              <span>Smart Quote Estimator</span>
            </div>
            <SplitTextReveal
              text="Dự Toán Ngân Sách Thông Minh Trong 30 Giây"
              as="h2"
              className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.15] text-[#3A322F]"
            />
            <p className="mt-4 font-editorial italic text-xl text-[#6E635E]">
              Tích chọn hạng mục cần thuê & kéo số lượng mâm tiệc — nhận ngay khoảng chi phí minh bạch trước khi tư vấn.
            </p>
          </div>
        )}

        {/* Quick Package Presets */}
        <div className="mb-8 flex flex-wrap items-center gap-2.5">
          <span className="text-xs uppercase tracking-[0.2em] text-[#6E635E] mr-1">
            Chọn nhanh theo gói:
          </span>
          {cms.packages.map((pkg) => {
            const isActive = activePackageName === pkg.name;
            return (
              <button
                key={pkg.id}
                type="button"
                onClick={() => applyPackagePreset(pkg.id)}
                className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  isActive
                    ? "border-[#C59B6D] bg-[#3A322F] text-[#FAF7F2] shadow-sm"
                    : "border-[#C59B6D]/40 bg-[#FAF7F2] text-[#3A322F] hover:border-[#C59B6D] hover:bg-[#C59B6D]/10"
                }`}
              >
                {pkg.name}
                {pkg.featured ? " ★" : ""}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Interactive Checkboxes + Sliders */}
          <div className="lg:col-span-7 space-y-8 rounded-3xl border border-[#C59B6D]/35 bg-[#FAF7F2]/90 p-6 sm:p-8 shadow-sm">
            {/* Table Count & Event Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-[#C59B6D]/25">
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <label
                    htmlFor={`${id}-tables`}
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#3A322F]"
                  >
                    <Users className="h-4 w-4 text-[#C59B6D]" strokeWidth={1.6} />
                    Số lượng mâm / bàn tiệc
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      id={`${id}-tables-num`}
                      type="number"
                      min={5}
                      max={150}
                      value={tableCount}
                      onChange={(e) =>
                        setTableCount(Math.max(5, Math.min(150, Number(e.target.value) || 5)))
                      }
                      className="w-16 rounded-lg border border-[#C59B6D]/50 bg-white px-2 py-1 text-center text-sm font-semibold text-[#3A322F] focus:border-[#C59B6D] focus:outline-none"
                    />
                    <span className="text-xs text-[#6E635E]">mâm</span>
                  </div>
                </div>
                <input
                  id={`${id}-tables`}
                  type="range"
                  min={5}
                  max={120}
                  step={5}
                  value={Math.min(120, tableCount)}
                  onChange={(e) => setTableCount(Number(e.target.value))}
                  className="luxury-range w-full"
                />
                <div className="mt-1.5 flex justify-between text-[11px] text-[#6E635E]">
                  <span>5 mâm</span>
                  <span>30 mâm</span>
                  <span>60 mâm</span>
                  <span>120+ mâm</span>
                </div>
              </div>

              <div>
                <label
                  htmlFor={`${id}-date`}
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#3A322F] mb-2.5"
                >
                  <Calendar className="h-4 w-4 text-[#C59B6D]" strokeWidth={1.6} />
                  Ngày tổ chức dự kiến
                </label>
                <input
                  id={`${id}-date`}
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full rounded-xl border border-[#C59B6D]/45 bg-white px-4 py-2.5 text-sm text-[#3A322F] focus:border-[#C59B6D] focus:outline-none"
                />
                <p className="mt-1.5 text-[11px] text-[#6E635E]">
                  Giúp Vui Hiền kiểm tra sẵn lịch trống & vật tư đẹp nhất
                </p>
              </div>
            </div>

            {/* Service Checkboxes grouped by 3 Core Groups */}
            <div className="space-y-6">
              {cms.serviceGroups.map((group) => {
                const items = cms.services.filter((s) => s.groupId === group.id);
                return (
                  <div key={group.id}>
                    <div className="flex items-center gap-2.5 mb-3">
                      <span className="font-display text-sm text-[#C59B6D]">{group.number}</span>
                      <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3A322F]">
                        {group.name}
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {items.map((svc) => {
                        const checked = selectedIds.includes(svc.id);
                        const itemMin =
                          svc.pricingMode === "per_table"
                            ? svc.basePriceMin + svc.perTablePriceMin * tableCount
                            : svc.basePriceMin;
                        const itemMax =
                          svc.pricingMode === "per_table"
                            ? svc.basePriceMax + svc.perTablePriceMax * tableCount
                            : svc.basePriceMax;

                        return (
                          <button
                            key={svc.id}
                            type="button"
                            onClick={() => toggleService(svc.id)}
                            className={`touch-luxury group flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all duration-300 cursor-pointer ${
                              checked
                                ? "border-[#C59B6D] bg-[#C59B6D]/10 shadow-sm"
                                : "border-[#3A322F]/12 bg-white/75 hover:border-[#C59B6D]/55"
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                checked
                                  ? "border-[#C59B6D] bg-[#C59B6D] text-[#FAF7F2]"
                                  : "border-[#3A322F]/30 bg-white"
                              }`}
                            >
                              {checked && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-medium text-[#3A322F] leading-snug">
                                {svc.name}
                              </div>
                              <div className="mt-1 text-[11px] text-[#6E635E]">
                                {formatMillions(itemMin)} – {formatMillions(itemMax)}
                                {svc.pricingMode === "per_table" ? ` (${tableCount} mâm)` : ""}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Live Summary & Lead Capture Form */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 rounded-3xl border border-[#C59B6D]/55 bg-[#3A322F] p-6 sm:p-8 text-[#FAF7F2] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#C59B6D]/25 pb-4">
              <div>
                <span className="text-[11px] uppercase tracking-[0.24em] text-[#DFC29D]">
                  Khoảng Ngân Sách Dự Kiến
                </span>
                {activePackageName && (
                  <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#C59B6D]/20 px-2.5 py-0.5 text-[11px] text-[#DFC29D]">
                    <Sparkles className="h-3 w-3" /> {activePackageName}
                  </div>
                )}
              </div>
              <span className="rounded-full border border-[#C59B6D]/40 px-3 py-1 text-xs text-[#DFC29D]">
                {calculation.selectedServices.length} hạng mục
              </span>
            </div>

            {/* Live Budget Display */}
            <div className="py-6 border-b border-[#C59B6D]/25">
              <motion.div
                key={`${calculation.min}-${calculation.max}`}
                initial={{ opacity: 0.5, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="font-display text-2xl sm:text-3xl text-[#FAF7F2] leading-tight"
              >
                {calculation.selectedServices.length > 0 ? (
                  <>
                    <span className="text-[#DFC29D]">{formatVnd(calculation.min)}</span>
                    <span className="mx-2 text-lg text-[#FAF7F2]/45">–</span>
                    <span>{formatVnd(calculation.max)}</span>
                  </>
                ) : (
                  <span className="text-lg text-[#FAF7F2]/60">
                    Chọn hạng mục bên trái để tính giá
                  </span>
                )}
              </motion.div>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#FAF7F2]/70">
                <span>Quy mô: {tableCount} mâm tiệc</span>
                {eventDate && <span>• Ngày: {eventDate}</span>}
              </div>

              {calculation.hasBundleDiscount && (
                <div className="mt-3 rounded-xl border border-[#C59B6D]/35 bg-[#C59B6D]/15 px-3.5 py-2 text-xs text-[#DFC29D]">
                  Đã áp dụng ưu đãi trọn gói (-6%) khi đặt từ 05 hạng mục trở lên.
                </div>
              )}

              {calculation.selectedServices.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {calculation.selectedServices.map((s) => (
                    <span
                      key={s.id}
                      className="rounded-full bg-[#292321] border border-[#C59B6D]/25 px-2.5 py-1 text-[11px] text-[#FAF7F2]/80"
                    >
                      {s.name.split(" ").slice(0, 4).join(" ")}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Lead Form */}
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.16em] text-[#DFC29D] mb-1.5">
                  Họ và tên *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Anh Minh / Chị Lan"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-xl border border-[#C59B6D]/35 bg-[#292321]/85 px-4 py-3 text-sm text-[#FAF7F2] placeholder:text-[#FAF7F2]/35 focus:border-[#C59B6D] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.16em] text-[#DFC29D] mb-1.5">
                  Số điện thoại / Zalo *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="09xx xxx xxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-[#C59B6D]/35 bg-[#292321]/85 px-4 py-3 text-sm text-[#FAF7F2] placeholder:text-[#FAF7F2]/35 focus:border-[#C59B6D] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.16em] text-[#DFC29D] mb-1.5">
                  Ghi chú mặt bằng / tông màu mong muốn {showNotesField ? "" : "(tùy chọn)"}
                </label>
                <textarea
                  rows={showNotesField ? 3 : 2}
                  placeholder="Ví dụ: Sân rộng 8m×18m, thích rạp voan kem & tiệc tối..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-[#C59B6D]/35 bg-[#292321]/85 px-4 py-2.5 text-sm text-[#FAF7F2] placeholder:text-[#FAF7F2]/35 focus:border-[#C59B6D] focus:outline-none resize-none"
                />
              </div>

              {errorMsg && (
                <p className="rounded-xl border border-[#D8A7A7]/50 bg-[#D8A7A7]/15 px-3.5 py-2 text-xs text-[#F3E4E4]">
                  {errorMsg}
                </p>
              )}

              <MagneticButton
                type="submit"
                disabled={submitting}
                className="w-full py-4 text-sm font-semibold tracking-wider uppercase"
              >
                {submitting ? "Đang gửi yêu cầu..." : "Nhận bảng báo giá chi tiết"}
              </MagneticButton>

              <p className="text-center text-[11px] leading-relaxed text-[#FAF7F2]/55">
                Vui Hiền cam kết tư vấn minh bạch, khảo sát mặt bằng miễn phí & không phát sinh chi phí ẩn.
              </p>
            </form>
          </div>
        </div>
      </div>

      {/* Luxury Confirmation Popup */}
      <AnimatePresence>
        {submittedModal && (
          <motion.div
            className="fixed inset-0 z-[110] flex items-center justify-center bg-[#1D1715]/80 backdrop-blur-md p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSubmittedModal(null)}
          >
            <motion.div
              className="relative w-full max-w-lg rounded-3xl border border-[#C59B6D]/55 bg-[#FAF7F2] p-7 sm:p-9 text-[#3A322F] shadow-2xl"
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSubmittedModal(null)}
                aria-label="Đóng thông báo"
                className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-[#C59B6D]/35 text-[#3A322F] hover:bg-[#C59B6D]/15 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#C59B6D]/15 text-[#C59B6D]">
                  <CheckCircle2 className="h-8 w-8" strokeWidth={1.5} />
                </div>
                <span className="mt-4 text-[11px] uppercase tracking-[0.24em] text-[#C59B6D]">
                  Đã Tiếp Nhận Yêu Cầu
                </span>
                <h3 className="mt-1 font-display text-2xl sm:text-3xl text-[#3A322F]">
                  Cảm ơn {submittedModal.name}!
                </h3>
                <p className="mt-2 text-sm text-[#6E635E] leading-relaxed">
                  Thông tin dự toán ({submittedModal.tables} mâm •{" "}
                  <strong className="text-[#3A322F]">
                    {formatMillions(submittedModal.min)} – {formatMillions(submittedModal.max)}
                  </strong>
                  ) đã được gửi về hệ thống Vui Hiền. Chuyên viên tư vấn sẽ liên hệ tới số{" "}
                  <strong>{submittedModal.phone}</strong> trong ít phút.
                </p>

                <div className="mt-6 flex flex-col sm:flex-row gap-3 w-full">
                  <a
                    href={buildZaloMessageUrl(
                      cms.brand.zaloPhone,
                      `Chào Vui Hiền, mình là ${submittedModal.name} (${submittedModal.phone}). Mình vừa dự toán ${submittedModal.tables} mâm (${formatMillions(submittedModal.min)} - ${formatMillions(submittedModal.max)}) cho ngày ${submittedModal.date}, gồm: ${submittedModal.items.join(", ")}. Nhờ Vui Hiền gửi mẫu chi tiết nhé!`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-shimmer flex-1 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-[#FAF7F2]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Nhắn ngay qua Zalo
                  </a>
                  <a
                    href={`tel:${cms.brand.hotlineRaw}`}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#3A322F]/25 px-5 py-3 text-sm font-medium text-[#3A322F] hover:border-[#C59B6D]"
                  >
                    <Phone className="h-4 w-4 text-[#C59B6D]" />
                    Gọi {cms.brand.hotline}
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
