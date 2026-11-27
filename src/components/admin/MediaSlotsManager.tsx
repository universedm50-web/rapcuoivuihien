"use client";

import React, { useRef, useState } from "react";
import {
  Check,
  Edit3,
  Image as ImageIcon,
  Loader2,
  Music,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type {
  BeforeAfterPair,
  CmsDatabase,
  ColorTone,
  GalleryItem,
  LookbookSlide,
  ServiceGroupId,
  ServiceItem,
  SpaceMode,
  TeamMember,
  Testimonial,
} from "@/lib/types";
import {
  COLOR_TONE_LABELS,
  GALLERY_CATEGORY_LABELS,
  SPACE_MODE_LABELS,
} from "@/lib/format";

type SectionKey =
  | "all"
  | "hero"
  | "music"
  | "groups"
  | "lookbook"
  | "before-after"
  | "services"
  | "gallery"
  | "team-testimonials";

interface UploadTarget {
  kind:
    | "hero"
    | "music"
    | "group"
    | "lookbook"
    | "before"
    | "after"
    | "service"
    | "gallery"
    | "gallery-new-day"
    | "gallery-new-night"
    | "team"
    | "testimonial";
  id?: string;
}

interface EditModalState {
  mode: "edit" | "create";
  kind:
    | "hero"
    | "music"
    | "group"
    | "lookbook"
    | "before-after"
    | "service"
    | "gallery"
    | "team"
    | "testimonial";
  id?: string;
  fields: Record<string, string>;
}

function toSlug(input: string): string {
  return (
    input
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `dich-vu-${Date.now()}`
  );
}

export function MediaSlotsManager({
  cms,
  onUpdated,
  showToast,
}: {
  cms: CmsDatabase;
  onUpdated: () => Promise<void>;
  showToast: (msg: string) => void;
}) {
  const [section, setSection] = useState<SectionKey>("all");
  const [albumSpaceTab, setAlbumSpaceTab] = useState<"all" | SpaceMode>("all");
  const [applyWatermark, setApplyWatermark] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [editModal, setEditModal] = useState<EditModalState | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const pendingTargetRef = useRef<UploadTarget | null>(null);

  const saveCmsPatch = async (payload: Partial<CmsDatabase>, successMsg: string) => {
    const res = await fetch("/api/cms", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await onUpdated();
      showToast(successMsg);
    } else {
      showToast("Không thể lưu thay đổi lên máy chủ.");
    }
  };

  const triggerUpload = (target: UploadTarget, acceptMode: "image" | "video" | "audio" = "image") => {
    pendingTargetRef.current = target;
    if (fileInputRef.current) {
      fileInputRef.current.accept =
        acceptMode === "audio"
          ? "audio/mpeg,audio/mp3,audio/mp4,audio/wav,audio/ogg,.mp3,.m4a,.wav,.ogg"
          : acceptMode === "video"
          ? "image/*,video/mp4,video/webm"
          : "image/*";
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const target = pendingTargetRef.current;
    if (!file || !target) return;

    const key = `${target.kind}-${target.id ?? "main"}`;
    setBusyKey(key);

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("applyWatermark", String(applyWatermark));

      const upRes = await fetch("/api/upload", { method: "POST", body: fd });
      const upData = await upRes.json();
      if (!upRes.ok) {
        showToast(upData.error || "Tải ảnh thất bại.");
        return;
      }

      const url: string = upData.url;
      const mediaType: "image" | "video" = upData.mediaType ?? "image";
      const savingsNote =
        mediaType === "image"
          ? ` (WebP giảm ${upData.savingsPercent}%${upData.watermarked ? ", đã đóng dấu VH" : ""})`
          : " (Video)";

      if (target.kind === "hero") {
        await saveCmsPatch(
          { hero: { ...cms.hero, mediaType, mediaUrl: url } },
          `Đã cập nhật Banner Hero Trang chủ${savingsNote}!`
        );
      } else if (target.kind === "music") {
        await saveCmsPatch(
          { music: { ...cms.music, enabled: true, audioUrl: url } },
          "Đã tải file nhạc nền Đám cưới (.MP3) và bật phát trên toàn website!"
        );
      } else if (target.kind === "group" && target.id) {
        await saveCmsPatch(
          {
            serviceGroups: cms.serviceGroups.map((g) =>
              g.id === target.id ? { ...g, previewImageUrl: url } : g
            ),
          },
          `Đã cập nhật ảnh Nhóm dịch vụ${savingsNote}!`
        );
      } else if (target.kind === "lookbook" && target.id) {
        await saveCmsPatch(
          {
            lookbook: cms.lookbook.map((lb) =>
              lb.id === target.id ? { ...lb, imageUrl: url } : lb
            ),
          },
          `Đã cập nhật ảnh Lookbook${savingsNote}!`
        );
      } else if (target.kind === "before" && target.id) {
        await saveCmsPatch(
          {
            beforeAfter: cms.beforeAfter.map((p) =>
              p.id === target.id ? { ...p, beforeImageUrl: url } : p
            ),
          },
          `Đã cập nhật ảnh TRƯỚC thi công${savingsNote}!`
        );
      } else if (target.kind === "after" && target.id) {
        await saveCmsPatch(
          {
            beforeAfter: cms.beforeAfter.map((p) =>
              p.id === target.id ? { ...p, afterImageUrl: url } : p
            ),
          },
          `Đã cập nhật ảnh SAU thi công${savingsNote}!`
        );
      } else if (target.kind === "service" && target.id) {
        await saveCmsPatch(
          {
            services: cms.services.map((s) =>
              s.id === target.id
                ? { ...s, featuredImageUrl: url, galleryImages: [url, ...s.galleryImages] }
                : s
            ),
          },
          `Đã cập nhật ảnh Dịch vụ${savingsNote}!`
        );
      } else if (target.kind === "gallery" && target.id) {
        await saveCmsPatch(
          {
            gallery: cms.gallery.map((g) =>
              g.id === target.id ? { ...g, imageUrl: url, mediaType } : g
            ),
          },
          `Đã cập nhật ảnh mẫu Thư viện${savingsNote}!`
        );
      } else if (target.kind === "gallery-new-day" || target.kind === "gallery-new-night") {
        const isNight = target.kind === "gallery-new-night";
        const nextNum = String(cms.gallery.length + 1).padStart(2, "0");
        const newItem: GalleryItem = {
          id: `gal-${Date.now()}`,
          code: isNight ? `VH-DEM${nextNum}` : `VH-NGAY${nextNum}`,
          title: isNight
            ? `Tiệc Buổi Tối Thực Tế #${nextNum}`
            : `Tiệc Ban Ngày Thực Tế #${nextNum}`,
          category: isNight ? "san-khau-phao-sang" : "rap-voan",
          tone: isNight ? "vang-dong" : "kem-trang",
          space: isNight ? "night" : "day",
          aspect: "portrait",
          mediaType,
          imageUrl: url,
          placeholderVariant: isNight ? "night-stage" : "day-tent",
          location: "Tư gia khách hàng",
          description: "Ảnh thi công thực tế Vui Hiền — nhấn Chỉnh sửa để cập nhật mô tả.",
          featuredHome: true,
        };
        await saveCmsPatch(
          { gallery: [newItem, ...cms.gallery] },
          `Đã thêm mẫu ${isNight ? "Tiệc buổi tối" : "Tiệc ban ngày"} (${newItem.code}) vào Album Thực Tế${savingsNote}!`
        );
      } else if (target.kind === "team" && target.id) {
        await saveCmsPatch(
          {
            team: cms.team.map((tm) =>
              tm.id === target.id ? { ...tm, imageUrl: url } : tm
            ),
          },
          `Đã cập nhật ảnh Đội ngũ${savingsNote}!`
        );
      } else if (target.kind === "testimonial" && target.id) {
        await saveCmsPatch(
          {
            testimonials: cms.testimonials.map((t) =>
              t.id === target.id ? { ...t, avatarUrl: url } : t
            ),
          },
          `Đã cập nhật ảnh Khách hàng đánh giá${savingsNote}!`
        );
      }
    } catch {
      showToast("Lỗi khi tải ảnh lên máy chủ.");
    } finally {
      setBusyKey(null);
      pendingTargetRef.current = null;
    }
  };

  const handleClearImage = async (target: UploadTarget) => {
    const key = `${target.kind}-${target.id ?? "main"}`;
    setBusyKey(key);
    try {
      if (target.kind === "hero") {
        await saveCmsPatch(
          { hero: { ...cms.hero, mediaType: "placeholder", mediaUrl: null } },
          "Đã xóa ảnh Banner Hero về nền mặc định."
        );
      } else if (target.kind === "music") {
        await saveCmsPatch(
          { music: { ...cms.music, audioUrl: null } },
          "Đã gỡ file MP3 — website sẽ phát nhạc Piano cưới mặc định."
        );
      } else if (target.kind === "group" && target.id) {
        await saveCmsPatch(
          {
            serviceGroups: cms.serviceGroups.map((g) =>
              g.id === target.id ? { ...g, previewImageUrl: null } : g
            ),
          },
          "Đã xóa ảnh Nhóm dịch vụ về khung mẫu."
        );
      } else if (target.kind === "lookbook" && target.id) {
        await saveCmsPatch(
          {
            lookbook: cms.lookbook.map((lb) =>
              lb.id === target.id ? { ...lb, imageUrl: null } : lb
            ),
          },
          "Đã xóa ảnh slide Lookbook về khung mẫu."
        );
      } else if (target.kind === "before" && target.id) {
        await saveCmsPatch(
          {
            beforeAfter: cms.beforeAfter.map((p) =>
              p.id === target.id ? { ...p, beforeImageUrl: null } : p
            ),
          },
          "Đã xóa ảnh TRƯỚC về khung mẫu."
        );
      } else if (target.kind === "after" && target.id) {
        await saveCmsPatch(
          {
            beforeAfter: cms.beforeAfter.map((p) =>
              p.id === target.id ? { ...p, afterImageUrl: null } : p
            ),
          },
          "Đã xóa ảnh SAU về khung mẫu."
        );
      } else if (target.kind === "service" && target.id) {
        await saveCmsPatch(
          {
            services: cms.services.map((s) =>
              s.id === target.id ? { ...s, featuredImageUrl: null } : s
            ),
          },
          "Đã xóa ảnh Dịch vụ về khung mẫu."
        );
      } else if (target.kind === "gallery" && target.id) {
        await saveCmsPatch(
          {
            gallery: cms.gallery.map((g) =>
              g.id === target.id ? { ...g, imageUrl: null } : g
            ),
          },
          "Đã xóa ảnh về khung mẫu mặc định."
        );
      } else if (target.kind === "team" && target.id) {
        await saveCmsPatch(
          {
            team: cms.team.map((tm) =>
              tm.id === target.id ? { ...tm, imageUrl: null } : tm
            ),
          },
          "Đã xóa ảnh Đội ngũ về khung mẫu."
        );
      } else if (target.kind === "testimonial" && target.id) {
        await saveCmsPatch(
          {
            testimonials: cms.testimonials.map((t) =>
              t.id === target.id ? { ...t, avatarUrl: null } : t
            ),
          },
          "Đã xóa ảnh Khách hàng về khung mẫu."
        );
      }
    } finally {
      setBusyKey(null);
    }
  };

  // Delete entire item from a repeatable block
  const handleDeleteItem = async (
    kind: "group" | "service" | "lookbook" | "before-after" | "gallery" | "team" | "testimonial",
    id: string
  ) => {
    setBusyKey(`del-${kind}-${id}`);
    try {
      if (kind === "group") {
        await saveCmsPatch(
          { serviceGroups: cms.serviceGroups.filter((g) => g.id !== id) },
          "Đã xóa nhóm dịch vụ khỏi Trang chủ và Menu."
        );
      } else if (kind === "gallery") {
        await saveCmsPatch(
          { gallery: cms.gallery.filter((g) => g.id !== id) },
          "Đã xóa mẫu khỏi Album Thực Tế & Thư viện."
        );
      } else if (kind === "service") {
        await saveCmsPatch(
          { services: cms.services.filter((s) => s.id !== id) },
          "Đã xóa dịch vụ khỏi website và công cụ dự toán."
        );
      } else if (kind === "lookbook") {
        await saveCmsPatch(
          { lookbook: cms.lookbook.filter((lb) => lb.id !== id) },
          "Đã xóa bộ sưu tập khỏi Lookbook trượt ngang."
        );
      } else if (kind === "before-after") {
        await saveCmsPatch(
          { beforeAfter: cms.beforeAfter.filter((p) => p.id !== id) },
          "Đã xóa cặp ảnh Trước / Sau."
        );
      } else if (kind === "team") {
        await saveCmsPatch(
          { team: cms.team.filter((tm) => tm.id !== id) },
          "Đã xóa mục khỏi danh sách Đội ngũ."
        );
      } else if (kind === "testimonial") {
        await saveCmsPatch(
          { testimonials: cms.testimonials.filter((t) => t.id !== id) },
          "Đã xóa đánh giá khách hàng."
        );
      }
    } finally {
      setBusyKey(null);
    }
  };

  const handleSaveEditModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editModal) return;
    setSavingEdit(true);
    try {
      const f = editModal.fields;

      // CREATE NEW ITEMS
      if (editModal.mode === "create") {
        if (editModal.kind === "group") {
          const name = (f.name ?? "").trim();
          if (!name) {
            showToast("Vui lòng nhập Tên nhóm dịch vụ.");
            return;
          }
          const nextNum = String(cms.serviceGroups.length + 1).padStart(2, "0");
          const newGroupId = toSlug(name);
          const uniqueId = cms.serviceGroups.some((g) => g.id === newGroupId)
            ? `${newGroupId}-${Date.now().toString().slice(-3)}`
            : newGroupId;
          const newGroup = {
            id: uniqueId,
            number: nextNum,
            name,
            shortName: (f.shortName ?? "").trim() || name,
            tagline: (f.tagline ?? "").trim() || "Trọn vẹn tinh tế theo phong cách Editorial Luxury",
            description:
              (f.description ?? "").trim() ||
              "Hạng mục dịch vụ cao cấp được thiết kế và thi công đồng bộ bởi Vui Hiền.",
            highlights: ["Thiết kế riêng theo yêu cầu", "Thi công đúng giờ – đúng mẫu"],
            previewImageUrl: null,
            placeholderVariant: "day-tent" as const,
          };
          await saveCmsPatch(
            { serviceGroups: [...cms.serviceGroups, newGroup] },
            `Đã thêm nhóm "${name}" lên Trang chủ, Menu Dịch vụ & Dự toán! Bạn có thể bấm "Tải ảnh" ngay trên thẻ mới.`
          );
        } else if (editModal.kind === "service") {
          const name = (f.name ?? "").trim();
          if (!name) {
            showToast("Vui lòng nhập Tên dịch vụ.");
            return;
          }
          const baseSlug = toSlug(name);
          const uniqueSlug = cms.services.some((s) => s.slug === baseSlug)
            ? `${baseSlug}-${Date.now().toString().slice(-4)}`
            : baseSlug;
          const groupId = (f.groupId as ServiceGroupId) || "cuoi-hoi";
          const pricingMode = f.pricingMode === "per_table" ? "per_table" : "fixed";
          const minVal = Math.max(0, Number(f.priceMin) || 1500000);
          const maxVal = Math.max(minVal, Number(f.priceMax) || minVal + 1500000);

          const newService: ServiceItem = {
            id: `svc-${Date.now()}`,
            slug: uniqueSlug,
            groupId,
            name,
            shortDesc:
              (f.shortDesc ?? "").trim() ||
              "Hạng mục dịch vụ cưới hỏi & sự kiện cao cấp thiết kế và thi công bởi Vui Hiền.",
            fullDesc:
              (f.fullDesc ?? "").trim() ||
              (f.shortDesc ?? "").trim() ||
              "Thi công chỉn chu, vật tư cao cấp, đúng giờ và minh bạch ngân sách.",
            unitLabel:
              pricingMode === "per_table"
                ? "Tính theo số lượng mâm/bàn tiệc"
                : "Trọn gói theo chương trình",
            pricingMode,
            basePriceMin: pricingMode === "fixed" ? minVal : 0,
            basePriceMax: pricingMode === "fixed" ? maxVal : 0,
            perTablePriceMin: pricingMode === "per_table" ? minVal : 0,
            perTablePriceMax: pricingMode === "per_table" ? maxVal : 0,
            priceDisplay:
              (f.priceDisplay ?? "").trim() ||
              `${new Intl.NumberFormat("vi-VN").format(minVal)}đ – ${new Intl.NumberFormat("vi-VN").format(maxVal)}đ`,
            materials:
              (f.materials ?? "").trim() || "Vật tư chọn lọc cao cấp, đồng bộ tông màu tiệc.",
            dimensions:
              (f.dimensions ?? "").trim() || "Thiết kế linh hoạt theo mặt bằng thực tế.",
            setupProcess:
              (f.setupProcess ?? "").trim() ||
              "Khảo sát mặt bằng → Chốt mẫu → Thi công bàn giao đúng giờ.",
            featuredImageUrl: null,
            galleryImages: [],
            placeholderVariant:
              groupId === "am-thanh-san-khau"
                ? "sound-light"
                : groupId === "sinh-nhat-su-kien"
                ? "birthday"
                : "day-tent",
            crossSellSlugs: ["rap-cuoi-cao-cap", "cong-hoa-cuoi", "am-thanh-anh-sang"],
          };

          await saveCmsPatch(
            { services: [...cms.services, newService] },
            `Đã thêm dịch vụ "${name}" vào website & Công cụ Dự toán! Bạn có thể bấm "Tải ảnh" ngay trên thẻ vừa tạo.`
          );
        } else if (editModal.kind === "lookbook") {
          const nextNum = String(cms.lookbook.length + 1).padStart(2, "0");
          const space = (f.space as SpaceMode) || "day";
          const newSlide: LookbookSlide = {
            id: `lb-${Date.now()}`,
            code: (f.code ?? "").trim() || `VH-LB${nextNum}`,
            title: (f.title ?? "").trim() || `Bộ Sưu Tập Mới #${nextNum}`,
            collection: (f.collection ?? "").trim() || "Bộ Sưu Tập Vui Hiền",
            subtitle:
              (f.subtitle ?? "").trim() ||
              "Thiết kế tinh tế theo phong cách Editorial Luxury.",
            space,
            tone: (f.tone as ColorTone) || "kem-trang",
            imageUrl: null,
            placeholderVariant: space === "night" ? "night-stage" : "day-tent",
            specs: (f.specs ?? "").trim() || "Thi công trọn gói theo yêu cầu gia đình",
          };
          await saveCmsPatch(
            { lookbook: [...cms.lookbook, newSlide] },
            `Đã thêm "${newSlide.title}" vào Lookbook trượt ngang Trang chủ!`
          );
        } else if (editModal.kind === "before-after") {
          const nextNum = String(cms.beforeAfter.length + 1).padStart(2, "0");
          const space = (f.space as SpaceMode) || "day";
          const newPair: BeforeAfterPair = {
            id: `ba-${Date.now()}`,
            code: `VH-BA${nextNum}`,
            title: (f.title ?? "").trim() || `Công trình biến hóa không gian #${nextNum}`,
            location: (f.location ?? "").trim() || "Mặt bằng tư gia khách hàng",
            areaSpec: (f.areaSpec ?? "").trim() || "Diện tích linh hoạt",
            setupDuration: (f.setupDuration ?? "").trim() || "Thi công hoàn thiện trong 6 giờ",
            space,
            beforeLabel: "Trước — Mặt bằng sân trống",
            afterLabel: "Sau — Vui Hiền hoàn thiện",
            beforeImageUrl: null,
            afterImageUrl: null,
            description:
              (f.description ?? "").trim() ||
              "Biến hóa mặt bằng thực tế thành không gian tiệc cưới sang trọng đúng giờ.",
          };
          await saveCmsPatch(
            { beforeAfter: [...cms.beforeAfter, newPair] },
            `Đã thêm cặp Trước / Sau "${newPair.title}" vào website!`
          );
        } else if (editModal.kind === "team") {
          const newTeam: TeamMember = {
            id: `team-${Date.now()}`,
            name: (f.name ?? "").trim() || "Tổ Chuyên Môn Vui Hiền",
            role: (f.role ?? "").trim() || "Kỹ Thuật & Thiết Kế",
            experience: (f.experience ?? "").trim() || "Tận tâm & Chuyên nghiệp",
            bio: (f.bio ?? "").trim() || "Đồng hành trọn vẹn cùng gia đình trong ngày trọng đại.",
            imageUrl: null,
            placeholderVariant: "team",
          };
          await saveCmsPatch(
            { team: [...cms.team, newTeam] },
            `Đã thêm "${newTeam.name}" vào trang Về Vui Hiền!`
          );
        } else if (editModal.kind === "testimonial") {
          const newTest: Testimonial = {
            id: `test-${Date.now()}`,
            coupleName: (f.coupleName ?? "").trim() || "Gia đình khách hàng Vui Hiền",
            eventTitle: (f.eventTitle ?? "").trim() || "Tiệc cưới trọn gói",
            location: "Khách hàng thực tế",
            quote:
              (f.quote ?? "").trim() ||
              "Dịch vụ chỉn chu, rạp đẹp đúng mẫu và đội ngũ rất nhiệt tình, đúng giờ.",
            avatarUrl: null,
            serviceTags: [{ label: "Rạp cưới cao cấp", slug: "rap-cuoi-cao-cap" }],
            rating: 5,
          };
          await saveCmsPatch(
            { testimonials: [newTest, ...cms.testimonials] },
            `Đã thêm cảm nhận của "${newTest.coupleName}" lên Trang chủ!`
          );
        }
        setEditModal(null);
        return;
      }

      // EDIT EXISTING ITEMS
      if (editModal.kind === "hero") {
        await saveCmsPatch(
          {
            hero: {
              ...cms.hero,
              eyebrow: f.eyebrow ?? cms.hero.eyebrow,
              headline: f.headline ?? cms.hero.headline,
              subheadline: f.subheadline ?? cms.hero.subheadline,
            },
          },
          "Đã lưu nội dung Banner Hero Trang chủ!"
        );
      } else if (editModal.kind === "music") {
        await saveCmsPatch(
          {
            music: {
              ...cms.music,
              title: f.title ?? cms.music.title,
              artist: f.artist ?? cms.music.artist,
            },
          },
          "Đã cập nhật tên bài hát & ca sĩ nhạc nền!"
        );
      } else if (editModal.kind === "group" && editModal.id) {
        await saveCmsPatch(
          {
            serviceGroups: cms.serviceGroups.map((g) =>
              g.id === editModal.id
                ? {
                    ...g,
                    name: f.name ?? g.name,
                    tagline: f.tagline ?? g.tagline,
                    description: f.description ?? g.description,
                  }
                : g
            ),
          },
          "Đã lưu thông tin Nhóm dịch vụ!"
        );
      } else if (editModal.kind === "lookbook" && editModal.id) {
        await saveCmsPatch(
          {
            lookbook: cms.lookbook.map((lb) =>
              lb.id === editModal.id
                ? {
                    ...lb,
                    code: f.code ?? lb.code,
                    title: f.title ?? lb.title,
                    collection: f.collection ?? lb.collection,
                    subtitle: f.subtitle ?? lb.subtitle,
                    specs: f.specs ?? lb.specs,
                    space: (f.space as SpaceMode) ?? lb.space,
                    tone: (f.tone as ColorTone) ?? lb.tone,
                  }
                : lb
            ),
          },
          "Đã lưu thông tin slide Lookbook!"
        );
      } else if (editModal.kind === "before-after" && editModal.id) {
        await saveCmsPatch(
          {
            beforeAfter: cms.beforeAfter.map((p) =>
              p.id === editModal.id
                ? {
                    ...p,
                    title: f.title ?? p.title,
                    location: f.location ?? p.location,
                    areaSpec: f.areaSpec ?? p.areaSpec,
                    setupDuration: f.setupDuration ?? p.setupDuration,
                    description: f.description ?? p.description,
                  }
                : p
            ),
          },
          "Đã lưu thông tin cặp ảnh Trước / Sau!"
        );
      } else if (editModal.kind === "service" && editModal.id) {
        await saveCmsPatch(
          {
            services: cms.services.map((s) =>
              s.id === editModal.id
                ? {
                    ...s,
                    groupId: (f.groupId as ServiceGroupId) ?? s.groupId,
                    name: f.name ?? s.name,
                    shortDesc: f.shortDesc ?? s.shortDesc,
                    priceDisplay: f.priceDisplay ?? s.priceDisplay,
                  }
                : s
            ),
          },
          "Đã lưu thông tin Dịch vụ!"
        );
      } else if (editModal.kind === "gallery" && editModal.id) {
        await saveCmsPatch(
          {
            gallery: cms.gallery.map((g) =>
              g.id === editModal.id
                ? {
                    ...g,
                    code: f.code ?? g.code,
                    title: f.title ?? g.title,
                    category: (f.category as GalleryItem["category"]) ?? g.category,
                    tone: (f.tone as ColorTone) ?? g.tone,
                    space: (f.space as SpaceMode) ?? g.space,
                    location: f.location ?? g.location,
                    description: f.description ?? g.description,
                  }
                : g
            ),
          },
          "Đã lưu thông tin mẫu Thư viện!"
        );
      } else if (editModal.kind === "team" && editModal.id) {
        await saveCmsPatch(
          {
            team: cms.team.map((tm) =>
              tm.id === editModal.id
                ? {
                    ...tm,
                    name: f.name ?? tm.name,
                    role: f.role ?? tm.role,
                    experience: f.experience ?? tm.experience,
                    bio: f.bio ?? tm.bio,
                  }
                : tm
            ),
          },
          "Đã lưu thông tin Đội ngũ!"
        );
      } else if (editModal.kind === "testimonial" && editModal.id) {
        await saveCmsPatch(
          {
            testimonials: cms.testimonials.map((t) =>
              t.id === editModal.id
                ? {
                    ...t,
                    coupleName: f.coupleName ?? t.coupleName,
                    eventTitle: f.eventTitle ?? t.eventTitle,
                    quote: f.quote ?? t.quote,
                  }
                : t
            ),
          },
          "Đã lưu Cảm nhận khách hàng!"
        );
      }
      setEditModal(null);
    } finally {
      setSavingEdit(false);
    }
  };

  const showSection = (key: Exclude<SectionKey, "all">) =>
    section === "all" || section === key;

  const SectionTabs: { id: SectionKey; label: string }[] = [
    { id: "all", label: "Tất cả vị trí" },
    { id: "hero", label: "Banner Hero" },
    { id: "music", label: "Nhạc nền Đám cưới" },
    { id: "groups", label: `Nhóm Dịch vụ (${cms.serviceGroups.length})` },
    { id: "lookbook", label: `Lookbook (${cms.lookbook.length})` },
    { id: "before-after", label: `Trước / Sau (${cms.beforeAfter.length})` },
    { id: "services", label: `Dịch vụ (${cms.services.length})` },
    { id: "gallery", label: `Album Sáng – Tối (${cms.gallery.length})` },
    { id: "team-testimonials", label: "Đội ngũ & Cảm nhận" },
  ];

  const ActionBar = ({
    slotKey,
    hasImage,
    onUpload,
    onEdit,
    onDeleteImage,
    onDeleteItem,
    deleteImageLabel = "Xóa ảnh",
    deleteItemLabel = "Xóa mục",
  }: {
    slotKey: string;
    hasImage: boolean;
    onUpload: () => void;
    onEdit: () => void;
    onDeleteImage?: () => void;
    onDeleteItem?: () => void;
    deleteImageLabel?: string;
    deleteItemLabel?: string;
  }) => {
    const isBusy = busyKey === slotKey;
    return (
      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#C59B6D]/20">
        <button
          type="button"
          disabled={isBusy}
          onClick={onUpload}
          className="btn-shimmer inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold cursor-pointer disabled:opacity-60"
        >
          {isBusy ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Upload className="h-3.5 w-3.5" />
          )}
          {hasImage ? "Đổi ảnh" : "Tải ảnh"}
        </button>

        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B6D]/55 bg-white px-3 py-1.5 text-[11px] font-medium text-[#3A322F] hover:bg-[#C59B6D]/12 cursor-pointer"
        >
          <Edit3 className="h-3.5 w-3.5 text-[#A67E52]" />
          Chỉnh sửa
        </button>

        {hasImage && onDeleteImage && (
          <button
            type="button"
            disabled={isBusy}
            onClick={onDeleteImage}
            className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] font-medium text-amber-800 hover:bg-amber-100 cursor-pointer disabled:opacity-60"
          >
            <Trash2 className="h-3 w-3" />
            {deleteImageLabel}
          </button>
        )}

        {onDeleteItem && (
          <button
            type="button"
            disabled={isBusy}
            onClick={onDeleteItem}
            className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-[11px] font-medium text-red-700 hover:bg-red-100 cursor-pointer disabled:opacity-60"
          >
            <Trash2 className="h-3 w-3" />
            {deleteItemLabel}
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="mt-8 space-y-8">
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={handleFileSelected}
      />

      {/* Top Controls Bar */}
      <div className="rounded-3xl border border-[#C59B6D]/40 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#C59B6D]">
              <ShieldCheck className="h-4 w-4" />
              Quản Lý Toàn Diện Sản Phẩm, Dịch Vụ & Hình Ảnh (Auto WebP + Watermark VH)
            </div>
            <h2 className="mt-1 font-display text-2xl text-[#3A322F]">
              Thêm Mới, Tải Ảnh, Chỉnh Sửa & Xóa Tự Động Đồng Bộ Website
            </h2>
          </div>

          <label className="inline-flex items-center gap-2.5 rounded-2xl border border-[#C59B6D]/40 bg-[#FAF7F2] px-4 py-2.5 text-xs font-medium text-[#3A322F] cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={applyWatermark}
              onChange={(e) => setApplyWatermark(e.target.checked)}
              className="h-4 w-4 accent-[#C59B6D]"
            />
            <span>Tự động nén WebP & đóng dấu VH khi tải ảnh</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#C59B6D]/20">
          {SectionTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSection(t.id)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                section === t.id
                  ? "border-[#C59B6D] bg-[#3A322F] text-[#FAF7F2]"
                  : "border-[#C59B6D]/35 bg-[#FAF7F2] text-[#3A322F] hover:border-[#C59B6D]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. HERO BANNER */}
      {showSection("hero") && (
        <section className="rounded-3xl border border-[#C59B6D]/45 bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#C59B6D] font-semibold">
                Vị trí 01 • Đầu Trang Chủ
              </span>
              <h3 className="font-display text-2xl text-[#3A322F]">
                Banner Hero Trang Chủ (Ảnh hoặc Video &lt; 5MB)
              </h3>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                cms.hero.mediaUrl
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-[#FAF7F2] text-[#6E635E] border border-[#C59B6D]/35"
              }`}
            >
              {cms.hero.mediaUrl
                ? cms.hero.mediaType === "video"
                  ? "Đang hiển thị Video thật"
                  : "Đang hiển thị Ảnh thật"
                : "Đang dùng nền mặc định"}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 aspect-[16/9] overflow-hidden rounded-2xl border border-[#C59B6D]/40 bg-[#292321]">
              {cms.hero.mediaUrl && cms.hero.mediaType === "video" ? (
                <video
                  src={cms.hero.mediaUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="h-full w-full object-cover"
                />
              ) : cms.hero.mediaUrl && cms.hero.mediaType === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cms.hero.mediaUrl}
                  alt="Banner Hero Trang chủ"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-[#FAF7F2]/75">
                  <ImageIcon className="h-8 w-8 text-[#DFC29D] mb-2" strokeWidth={1.3} />
                  <p className="text-xs">Chưa có ảnh/video — đang hiển thị nền mặc định</p>
                </div>
              )}
            </div>

            <div className="lg:col-span-6 space-y-3">
              <div className="text-[11px] uppercase tracking-[0.2em] text-[#C59B6D]">
                {cms.hero.eyebrow}
              </div>
              <h4 className="font-display text-xl text-[#3A322F]">{cms.hero.headline}</h4>
              <p className="text-xs text-[#6E635E] leading-relaxed">{cms.hero.subheadline}</p>

              <ActionBar
                slotKey="hero-main"
                hasImage={Boolean(cms.hero.mediaUrl)}
                onUpload={() => triggerUpload({ kind: "hero" }, "video")}
                onEdit={() =>
                  setEditModal({
                    mode: "edit",
                    kind: "hero",
                    fields: {
                      eyebrow: cms.hero.eyebrow,
                      headline: cms.hero.headline,
                      subheadline: cms.hero.subheadline,
                    },
                  })
                }
                onDeleteImage={() => handleClearImage({ kind: "hero" })}
                deleteImageLabel="Xóa ảnh banner"
              />
            </div>
          </div>
        </section>
      )}

      {/* 1B. WEDDING BACKGROUND MUSIC (MP3 / PIANO FALLBACK) */}
      {showSection("music") && (
        <section className="rounded-3xl border border-[#C59B6D]/45 bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#C59B6D] font-semibold">
                Nhạc Nền Website • Đĩa Xoay Luxury Góc Dưới Trái
              </span>
              <h3 className="font-display text-2xl text-[#3A322F] flex items-center gap-2">
                <Music className="h-5 w-5 text-[#C59B6D]" />
                Nhạc Nền Đám Cưới (MP3 / Piano Hòa Tấu)
              </h3>
            </div>

            <label className="inline-flex items-center gap-2 rounded-full border border-[#C59B6D]/45 bg-[#FAF7F2] px-4 py-2 text-xs font-semibold text-[#3A322F] cursor-pointer">
              <input
                type="checkbox"
                checked={cms.music?.enabled ?? true}
                onChange={(e) =>
                  saveCmsPatch(
                    { music: { ...cms.music, enabled: e.target.checked } },
                    e.target.checked ? "Đã bật trình phát nhạc nền!" : "Đã tắt trình phát nhạc nền."
                  )
                }
                className="h-4 w-4 accent-[#C59B6D]"
              />
              <span>Hiển thị nút nhạc nền trên web</span>
            </label>
          </div>

          <div className="rounded-2xl border border-[#C59B6D]/30 bg-[#FAF7F2] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-[0.16em] text-[#C59B6D]">
                  {cms.music?.audioUrl ? "Đang dùng file nhạc MP3 riêng" : "Đang phát Piano hòa tấu tích hợp sẵn"}
                </div>
                <div className="font-display text-xl text-[#3A322F] mt-0.5">
                  {cms.music?.title || "Can't Help Falling in Love"}
                </div>
                <div className="text-xs text-[#6E635E]">
                  {cms.music?.artist || "Kina Grannis / Haley Reinhart"}
                </div>
              </div>

              {cms.music?.audioUrl && (
                <audio controls src={cms.music.audioUrl} className="h-10 max-w-full sm:w-72" />
              )}
            </div>

            <p className="text-xs text-[#6E635E]">
              Website đã tích hợp sẵn bản nhạc <strong>Piano đám cưới êm dịu</strong> để phát ngay. Khi bạn có file <code>.mp3</code> bài <strong>Can&apos;t Help Falling in Love – Kina Grannis / Haley Reinhart</strong> trên máy, bấm nút <strong>Tải file MP3</strong> bên dưới để gắn làm nhạc nền chính thức.
            </p>

            <ActionBar
              slotKey="music-main"
              hasImage={Boolean(cms.music?.audioUrl)}
              onUpload={() => triggerUpload({ kind: "music" }, "audio")}
              onEdit={() =>
                setEditModal({
                  mode: "edit",
                  kind: "music",
                  fields: {
                    title: cms.music?.title ?? "Can't Help Falling in Love",
                    artist: cms.music?.artist ?? "Kina Grannis / Haley Reinhart",
                  },
                })
              }
              onDeleteImage={() => handleClearImage({ kind: "music" })}
              deleteImageLabel="Gỡ file MP3"
            />
          </div>
        </section>
      )}

      {/* 2. CORE SERVICE GROUPS ON HOMEPAGE */}
      {showSection("groups") && (
        <section className="rounded-3xl border border-[#C59B6D]/35 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#C59B6D] font-semibold">
                Vị trí 02 • Khối Dịch Vụ Trên Trang Chủ
              </span>
              <h3 className="font-display text-2xl text-[#3A322F]">
                Các Nhóm Dịch Vụ Trang Chủ ({cms.serviceGroups.length} Nhóm)
              </h3>
              <p className="text-xs text-[#6E635E] mt-0.5">
                Thêm nhóm dịch vụ mới sẽ tự động hiện thêm thẻ lớn trên Trang chủ, Menu Dịch vụ và
                Công cụ Dự toán.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setEditModal({
                  mode: "create",
                  kind: "group",
                  fields: {
                    name: "",
                    shortName: "",
                    tagline: "",
                    description: "",
                  },
                })
              }
              className="btn-shimmer inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Thêm nhóm dịch vụ Trang chủ
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {cms.serviceGroups.map((g) => (
              <div
                key={g.id}
                className="flex flex-col justify-between rounded-2xl border border-[#C59B6D]/30 bg-[#FAF7F2] p-4 space-y-3"
              >
                <div className="space-y-3">
                  <div className="aspect-[16/10] overflow-hidden rounded-xl bg-[#3A322F] flex items-center justify-center text-xs text-[#DFC29D]">
                    {g.previewImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={g.previewImageUrl}
                        alt={g.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>Khung mẫu Nhóm {g.number}</span>
                    )}
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-[#C59B6D]">
                      Nhóm {g.number} • {cms.services.filter((s) => s.groupId === g.id).length} dịch vụ
                    </div>
                    <h4 className="font-display text-lg text-[#3A322F]">{g.name}</h4>
                    <p className="text-xs text-[#6E635E] line-clamp-2 mt-1">{g.tagline}</p>
                    <button
                      type="button"
                      onClick={() =>
                        setEditModal({
                          mode: "create",
                          kind: "service",
                          fields: {
                            groupId: g.id,
                            name: "",
                            pricingMode: "fixed",
                            priceMin: "2000000",
                            priceMax: "5000000",
                            priceDisplay: "",
                            shortDesc: "",
                            materials: "",
                            dimensions: "",
                          },
                        })
                      }
                      className="mt-2.5 inline-flex items-center gap-1 rounded-full border border-[#C59B6D]/60 bg-white px-3 py-1 text-[11px] font-semibold text-[#A67E52] hover:bg-[#C59B6D] hover:text-white transition-colors cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                      Thêm dịch vụ vào nhóm này
                    </button>
                  </div>
                </div>

                <ActionBar
                  slotKey={`group-${g.id}`}
                  hasImage={Boolean(g.previewImageUrl)}
                  onUpload={() => triggerUpload({ kind: "group", id: g.id })}
                  onEdit={() =>
                    setEditModal({
                      mode: "edit",
                      kind: "group",
                      id: g.id,
                      fields: {
                        name: g.name,
                        tagline: g.tagline,
                        description: g.description,
                      },
                    })
                  }
                  onDeleteImage={() => handleClearImage({ kind: "group", id: g.id })}
                  onDeleteItem={() => handleDeleteItem("group", g.id)}
                  deleteItemLabel="Xóa nhóm"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. LOOKBOOK HORIZONTAL SLIDES */}
      {showSection("lookbook") && (
        <section className="rounded-3xl border border-[#C59B6D]/35 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#C59B6D] font-semibold">
                Vị trí 03 • Trang Chủ
              </span>
              <h3 className="font-display text-2xl text-[#3A322F]">
                Lookbook Trượt Ngang ({cms.lookbook.length} Bộ Sưu Tập)
              </h3>
            </div>
            <button
              type="button"
              onClick={() =>
                setEditModal({
                  mode: "create",
                  kind: "lookbook",
                  fields: {
                    code: `VH-LB${String(cms.lookbook.length + 1).padStart(2, "0")}`,
                    title: "",
                    collection: "Bộ Sưu Tập Rạp Voan",
                    subtitle: "",
                    specs: "",
                    space: "day",
                    tone: "kem-trang",
                  },
                })
              }
              className="btn-shimmer inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Thêm bộ sưu tập Lookbook
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {cms.lookbook.map((lb) => (
              <div
                key={lb.id}
                className="flex flex-col justify-between rounded-2xl border border-[#C59B6D]/30 bg-[#FAF7F2] p-4 space-y-3"
              >
                <div className="space-y-3">
                  <div className="aspect-[16/10] overflow-hidden rounded-xl bg-[#3A322F] flex items-center justify-center text-xs text-[#DFC29D]">
                    {lb.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={lb.imageUrl}
                        alt={lb.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>{lb.code} • Khung mẫu</span>
                    )}
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-[#C59B6D]">
                      {lb.code} • {SPACE_MODE_LABELS[lb.space]}
                    </div>
                    <h4 className="font-display text-lg text-[#3A322F]">{lb.title}</h4>
                    <p className="text-xs text-[#6E635E] line-clamp-2 mt-0.5">{lb.subtitle}</p>
                  </div>
                </div>

                <ActionBar
                  slotKey={`lookbook-${lb.id}`}
                  hasImage={Boolean(lb.imageUrl)}
                  onUpload={() => triggerUpload({ kind: "lookbook", id: lb.id })}
                  onEdit={() =>
                    setEditModal({
                      mode: "edit",
                      kind: "lookbook",
                      id: lb.id,
                      fields: {
                        code: lb.code,
                        title: lb.title,
                        collection: lb.collection,
                        subtitle: lb.subtitle,
                        specs: lb.specs,
                        space: lb.space,
                        tone: lb.tone,
                      },
                    })
                  }
                  onDeleteImage={() => handleClearImage({ kind: "lookbook", id: lb.id })}
                  onDeleteItem={() => handleDeleteItem("lookbook", lb.id)}
                  deleteItemLabel="Xóa slide"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. BEFORE / AFTER PAIRS */}
      {showSection("before-after") && (
        <section className="rounded-3xl border border-[#C59B6D]/35 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#C59B6D] font-semibold">
                Vị trí 04 • Trang Chủ & Thư Viện
              </span>
              <h3 className="font-display text-2xl text-[#3A322F]">
                Cặp Ảnh Thanh Trượt Trước – Sau ({cms.beforeAfter.length} Công Trình)
              </h3>
            </div>
            <button
              type="button"
              onClick={() =>
                setEditModal({
                  mode: "create",
                  kind: "before-after",
                  fields: {
                    title: "",
                    location: "Sân nhà tư gia • 30 mâm",
                    areaSpec: "150 m²",
                    setupDuration: "Thi công hoàn thiện trong 6 giờ",
                    space: "day",
                    description: "",
                  },
                })
              }
              className="btn-shimmer inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Thêm cặp Trước / Sau
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {cms.beforeAfter.map((pair) => (
              <div
                key={pair.id}
                className="rounded-2xl border border-[#C59B6D]/30 bg-[#FAF7F2] p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-[#C59B6D]">
                      {pair.code} • {pair.setupDuration}
                    </div>
                    <h4 className="font-display text-lg text-[#3A322F]">{pair.title}</h4>
                    <p className="text-xs text-[#6E635E] mt-0.5">{pair.location}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setEditModal({
                          mode: "edit",
                          kind: "before-after",
                          id: pair.id,
                          fields: {
                            title: pair.title,
                            location: pair.location,
                            areaSpec: pair.areaSpec,
                            setupDuration: pair.setupDuration,
                            description: pair.description,
                          },
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-[#C59B6D]/50 bg-white px-3 py-1 text-[11px] font-medium text-[#3A322F] hover:bg-[#C59B6D]/10 cursor-pointer"
                    >
                      <Edit3 className="h-3 w-3 text-[#A67E52]" />
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteItem("before-after", pair.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] text-red-700 hover:bg-red-100 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      Xóa
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-[#C59B6D]/25 bg-white p-3 space-y-2.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6E635E]">
                      Ảnh TRƯỚC thi công
                    </div>
                    <div className="aspect-[16/10] overflow-hidden rounded-lg bg-[#3A322F] flex items-center justify-center text-[11px] text-[#DFC29D]">
                      {pair.beforeImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={pair.beforeImageUrl}
                          alt="Trước thi công"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span>Khung sân trống mẫu</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busyKey === `before-${pair.id}`}
                        onClick={() => triggerUpload({ kind: "before", id: pair.id })}
                        className="btn-shimmer inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold cursor-pointer"
                      >
                        <Upload className="h-3 w-3" />
                        {pair.beforeImageUrl ? "Đổi ảnh" : "Tải ảnh"}
                      </button>
                      {pair.beforeImageUrl && (
                        <button
                          type="button"
                          onClick={() => handleClearImage({ kind: "before", id: pair.id })}
                          className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] text-red-700 hover:bg-red-100 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                          Xóa
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#C59B6D]/25 bg-white p-3 space-y-2.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#A67E52]">
                      Ảnh SAU hoàn thiện
                    </div>
                    <div className="aspect-[16/10] overflow-hidden rounded-lg bg-[#3A322F] flex items-center justify-center text-[11px] text-[#DFC29D]">
                      {pair.afterImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={pair.afterImageUrl}
                          alt="Sau hoàn thiện"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span>Khung rạp hoàn thiện</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busyKey === `after-${pair.id}`}
                        onClick={() => triggerUpload({ kind: "after", id: pair.id })}
                        className="btn-shimmer inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold cursor-pointer"
                      >
                        <Upload className="h-3 w-3" />
                        {pair.afterImageUrl ? "Đổi ảnh" : "Tải ảnh"}
                      </button>
                      {pair.afterImageUrl && (
                        <button
                          type="button"
                          onClick={() => handleClearImage({ kind: "after", id: pair.id })}
                          className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] text-red-700 hover:bg-red-100 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                          Xóa
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. SERVICES BLOCK — WITH "+ THÊM DỊCH VỤ MỚI" */}
      {showSection("services") && (
        <section className="rounded-3xl border border-[#C59B6D]/35 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#C59B6D] font-semibold">
                Vị trí 05 • Trang Dịch Vụ, Chi Tiết & Công Cụ Dự Toán
              </span>
              <h3 className="font-display text-2xl text-[#3A322F]">
                Danh Mục Dịch Vụ / Sản Phẩm ({cms.services.length} Hạng Mục)
              </h3>
              <p className="text-xs text-[#6E635E] mt-0.5">
                Khi bấm <strong>Thêm dịch vụ mới</strong>, website sẽ tự động hiển thị dịch vụ đó
                trong đúng nhóm trên trang Dịch vụ, tạo trang chi tiết riêng và thêm vào Công cụ Dự
                toán.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setEditModal({
                  mode: "create",
                  kind: "service",
                  fields: {
                    groupId: "cuoi-hoi",
                    name: "",
                    pricingMode: "fixed",
                    priceMin: "2000000",
                    priceMax: "5000000",
                    priceDisplay: "",
                    shortDesc: "",
                    materials: "",
                    dimensions: "",
                  },
                })
              }
              className="btn-shimmer inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Thêm dịch vụ / sản phẩm mới
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {cms.services.map((svc) => {
              const grp = cms.serviceGroups.find((g) => g.id === svc.groupId);
              return (
                <div
                  key={svc.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#C59B6D]/30 bg-[#FAF7F2] p-4 space-y-3"
                >
                  <div className="space-y-3">
                    <div className="aspect-[16/10] overflow-hidden rounded-xl bg-[#3A322F] flex items-center justify-center text-xs text-[#DFC29D]">
                      {svc.featuredImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={svc.featuredImageUrl}
                          alt={svc.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span>Khung mẫu dịch vụ</span>
                      )}
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.16em] text-[#C59B6D]">
                        {grp?.shortName ?? svc.groupId}
                      </div>
                      <h4 className="font-display text-base font-semibold text-[#3A322F] leading-snug mt-0.5">
                        {svc.name}
                      </h4>
                      <p className="text-[11px] text-[#A67E52] mt-1">{svc.priceDisplay}</p>
                    </div>
                  </div>

                  <ActionBar
                    slotKey={`service-${svc.id}`}
                    hasImage={Boolean(svc.featuredImageUrl)}
                    onUpload={() => triggerUpload({ kind: "service", id: svc.id })}
                    onEdit={() =>
                      setEditModal({
                        mode: "edit",
                        kind: "service",
                        id: svc.id,
                        fields: {
                          groupId: svc.groupId,
                          name: svc.name,
                          shortDesc: svc.shortDesc,
                          priceDisplay: svc.priceDisplay,
                        },
                      })
                    }
                    onDeleteImage={() => handleClearImage({ kind: "service", id: svc.id })}
                    onDeleteItem={() => handleDeleteItem("service", svc.id)}
                    deleteItemLabel="Xóa dịch vụ"
                  />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 6. ALBUM THỰC TẾ • ĐẢO TÔNG SÁNG – TỐI (HOMEPAGE & GALLERY) */}
      {showSection("gallery") && (
        <section className="rounded-3xl border border-[#C59B6D]/45 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#C59B6D] font-semibold">
                Vị trí 06 • Trang Chủ & Trang Thư Viện Thực Tế
              </span>
              <h3 className="font-display text-2xl text-[#3A322F]">
                ALBUM THỰC TẾ • ĐẢO TÔNG SÁNG – TỐI ({cms.gallery.length} Mẫu)
              </h3>
              <p className="text-xs text-[#6E635E] mt-0.5">
                Quản lý trực tiếp ảnh hiển thị ở 2 tab <strong>Tiệc ban ngày (Sáng)</strong> và{" "}
                <strong>Tiệc buổi tối (Tối)</strong> trên Trang chủ và Thư viện.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busyKey === "gallery-new-day-main"}
                onClick={() => triggerUpload({ kind: "gallery-new-day" }, "video")}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B6D] bg-[#FAF7F2] px-4 py-2 text-xs font-semibold text-[#3A322F] hover:bg-[#C59B6D] hover:text-white transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Thêm ảnh Tiệc ban ngày
              </button>
              <button
                type="button"
                disabled={busyKey === "gallery-new-night-main"}
                onClick={() => triggerUpload({ kind: "gallery-new-night" }, "video")}
                className="btn-shimmer inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Thêm ảnh Tiệc buổi tối
              </button>
            </div>
          </div>

          {/* Day / Night Sub-filter Tabs */}
          <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-[#C59B6D]/20">
            {[
              { id: "all" as const, label: `Tất cả (${cms.gallery.length})` },
              {
                id: "day" as const,
                label: `Tiệc ban ngày — Nền Sáng (${cms.gallery.filter((g) => g.space === "day").length})`,
              },
              {
                id: "night" as const,
                label: `Tiệc buổi tối — Nền Tối (${cms.gallery.filter((g) => g.space === "night").length})`,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAlbumSpaceTab(tab.id)}
                className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  albumSpaceTab === tab.id
                    ? tab.id === "night"
                      ? "border-[#C59B6D] bg-[#3A322F] text-[#FAF7F2]"
                      : "border-[#C59B6D] bg-[#C59B6D] text-[#FAF7F2]"
                    : "border-[#C59B6D]/35 bg-[#FAF7F2] text-[#3A322F] hover:border-[#C59B6D]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {cms.gallery
              .filter((g) => albumSpaceTab === "all" || g.space === albumSpaceTab)
              .map((g) => (
                <div
                  key={g.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 space-y-3 ${
                    g.space === "night"
                      ? "border-[#C59B6D]/45 bg-[#3A322F]/5"
                      : "border-[#C59B6D]/30 bg-[#FAF7F2]"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="aspect-[16/10] overflow-hidden rounded-xl bg-[#3A322F] flex items-center justify-center text-xs text-[#DFC29D]">
                      {g.imageUrl ? (
                        g.mediaType === "video" ? (
                          <video src={g.imageUrl} muted className="h-full w-full object-cover" />
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={g.imageUrl}
                            alt={g.title}
                            className="h-full w-full object-cover"
                          />
                        )
                      ) : (
                        <span>{g.code} • Khung mẫu</span>
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] uppercase tracking-[0.14em]">
                        <span
                          className={`rounded-full px-2 py-0.5 font-semibold ${
                            g.space === "night"
                              ? "bg-[#3A322F] text-[#DFC29D]"
                              : "bg-[#C59B6D]/20 text-[#8F683E]"
                          }`}
                        >
                          {SPACE_MODE_LABELS[g.space]}
                        </span>
                        <span className="text-[#C59B6D]">
                          {g.code} • {GALLERY_CATEGORY_LABELS[g.category]}
                        </span>
                      </div>
                      <h4 className="font-display text-base font-semibold text-[#3A322F] mt-1">
                        {g.title}
                      </h4>
                      <p className="text-xs text-[#6E635E] line-clamp-2 mt-0.5">{g.description}</p>
                    </div>
                  </div>

                  <ActionBar
                    slotKey={`gallery-${g.id}`}
                    hasImage={Boolean(g.imageUrl)}
                    onUpload={() => triggerUpload({ kind: "gallery", id: g.id }, "video")}
                    onEdit={() =>
                      setEditModal({
                        mode: "edit",
                        kind: "gallery",
                        id: g.id,
                        fields: {
                          code: g.code,
                          title: g.title,
                          category: g.category,
                          tone: g.tone,
                          space: g.space,
                          location: g.location,
                          description: g.description,
                        },
                      })
                    }
                    onDeleteImage={() => handleClearImage({ kind: "gallery", id: g.id })}
                    onDeleteItem={() => handleDeleteItem("gallery", g.id)}
                    deleteImageLabel="Xóa ảnh"
                    deleteItemLabel="Xóa mẫu"
                  />
                </div>
              ))}
          </div>
        </section>
      )}

      {/* 7. TEAM & TESTIMONIALS */}
      {showSection("team-testimonials") && (
        <section className="rounded-3xl border border-[#C59B6D]/35 bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#C59B6D] font-semibold">
                Vị trí 07 • Về Vui Hiền & Cảm Nhận Gia Đình
              </span>
              <h3 className="font-display text-2xl text-[#3A322F]">
                Ảnh Đội Ngũ Tác Nghiệp & Cặp Đôi Đánh Giá
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setEditModal({
                    mode: "create",
                    kind: "team",
                    fields: {
                      name: "",
                      role: "",
                      experience: "5+ năm kinh nghiệm",
                      bio: "",
                    },
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B6D] bg-[#FAF7F2] px-4 py-2 text-xs font-semibold text-[#3A322F] hover:bg-[#C59B6D] hover:text-white transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Thêm đội ngũ
              </button>
              <button
                type="button"
                onClick={() =>
                  setEditModal({
                    mode: "create",
                    kind: "testimonial",
                    fields: {
                      coupleName: "",
                      eventTitle: "Lễ Thành Hôn • 35 Mâm",
                      quote: "",
                    },
                  })
                }
                className="btn-shimmer inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Thêm cảm nhận khách
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {cms.team.map((tm) => (
              <div
                key={tm.id}
                className="flex flex-col justify-between rounded-2xl border border-[#C59B6D]/30 bg-[#FAF7F2] p-4 space-y-3"
              >
                <div className="space-y-3">
                  <div className="aspect-[16/10] overflow-hidden rounded-xl bg-[#3A322F] flex items-center justify-center text-xs text-[#DFC29D]">
                    {tm.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={tm.imageUrl}
                        alt={tm.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>Khung ảnh đội ngũ</span>
                    )}
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.16em] text-[#C59B6D]">
                      {tm.role}
                    </div>
                    <h4 className="font-display text-base font-semibold text-[#3A322F]">
                      {tm.name}
                    </h4>
                  </div>
                </div>

                <ActionBar
                  slotKey={`team-${tm.id}`}
                  hasImage={Boolean(tm.imageUrl)}
                  onUpload={() => triggerUpload({ kind: "team", id: tm.id })}
                  onEdit={() =>
                    setEditModal({
                      mode: "edit",
                      kind: "team",
                      id: tm.id,
                      fields: {
                        name: tm.name,
                        role: tm.role,
                        experience: tm.experience,
                        bio: tm.bio,
                      },
                    })
                  }
                  onDeleteImage={() => handleClearImage({ kind: "team", id: tm.id })}
                  onDeleteItem={() => handleDeleteItem("team", tm.id)}
                  deleteItemLabel="Xóa"
                />
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#C59B6D]/25 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {cms.testimonials.map((t) => (
              <div
                key={t.id}
                className="flex flex-col justify-between rounded-2xl border border-[#D8A7A7]/50 bg-[#FAF4F2] p-4 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[#D8A7A7] bg-[#3A322F] flex items-center justify-center text-[10px] text-[#DFC29D]">
                    {t.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={t.avatarUrl}
                        alt={t.coupleName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>Ảnh</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-sm font-semibold text-[#3A322F] truncate">
                      {t.coupleName}
                    </div>
                    <div className="text-[11px] text-[#6E635E] truncate">{t.eventTitle}</div>
                  </div>
                </div>

                <ActionBar
                  slotKey={`testimonial-${t.id}`}
                  hasImage={Boolean(t.avatarUrl)}
                  onUpload={() => triggerUpload({ kind: "testimonial", id: t.id })}
                  onEdit={() =>
                    setEditModal({
                      mode: "edit",
                      kind: "testimonial",
                      id: t.id,
                      fields: {
                        coupleName: t.coupleName,
                        eventTitle: t.eventTitle,
                        quote: t.quote,
                      },
                    })
                  }
                  onDeleteImage={() => handleClearImage({ kind: "testimonial", id: t.id })}
                  onDeleteItem={() => handleDeleteItem("testimonial", t.id)}
                  deleteItemLabel="Xóa"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CREATE / EDIT MODAL */}
      {editModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D1715]/75 backdrop-blur-sm p-4"
          onClick={() => setEditModal(null)}
        >
          <form
            onSubmit={handleSaveEditModal}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-[#C59B6D]/55 bg-[#FAF7F2] p-6 sm:p-7 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#C59B6D]/25 pb-3">
              <h3 className="font-display text-xl text-[#3A322F]">
                {editModal.mode === "create"
                  ? "Thêm Mới & Tự Động Hiển Thị Lên Website"
                  : "Chỉnh Sửa Thông Tin"}
              </h3>
              <button
                type="button"
                onClick={() => setEditModal(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C59B6D]/40 text-[#3A322F] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 max-h-[65vh] overflow-y-auto pr-1 text-sm">
              {Object.entries(editModal.fields).map(([fieldKey, val]) => {
                if (fieldKey === "groupId") {
                  return (
                    <label key={fieldKey} className="block space-y-1">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#6E635E]">
                        Thuộc Nhóm Dịch Vụ
                      </span>
                      <select
                        value={val}
                        onChange={(e) =>
                          setEditModal({
                            ...editModal,
                            fields: { ...editModal.fields, [fieldKey]: e.target.value },
                          })
                        }
                        className="w-full rounded-xl border border-[#C59B6D]/45 bg-white px-3.5 py-2.5"
                      >
                        {cms.serviceGroups.map((g) => (
                          <option key={g.id} value={g.id}>
                            Nhóm {g.number} — {g.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  );
                }

                if (fieldKey === "pricingMode") {
                  return (
                    <label key={fieldKey} className="block space-y-1">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#6E635E]">
                        Cách tính giá trong Công cụ Dự toán
                      </span>
                      <select
                        value={val}
                        onChange={(e) =>
                          setEditModal({
                            ...editModal,
                            fields: { ...editModal.fields, [fieldKey]: e.target.value },
                          })
                        }
                        className="w-full rounded-xl border border-[#C59B6D]/45 bg-white px-3.5 py-2.5"
                      >
                        <option value="fixed">Tính trọn gói theo chương trình</option>
                        <option value="per_table">Tính theo số lượng mâm / bàn tiệc</option>
                      </select>
                    </label>
                  );
                }

                if (fieldKey === "category") {
                  return (
                    <label key={fieldKey} className="block space-y-1">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#6E635E]">
                        Hạng mục
                      </span>
                      <select
                        value={val}
                        onChange={(e) =>
                          setEditModal({
                            ...editModal,
                            fields: { ...editModal.fields, [fieldKey]: e.target.value },
                          })
                        }
                        className="w-full rounded-xl border border-[#C59B6D]/45 bg-white px-3.5 py-2.5"
                      >
                        {Object.entries(GALLERY_CATEGORY_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </label>
                  );
                }

                if (fieldKey === "tone") {
                  return (
                    <label key={fieldKey} className="block space-y-1">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#6E635E]">
                        Tông màu tiệc
                      </span>
                      <select
                        value={val}
                        onChange={(e) =>
                          setEditModal({
                            ...editModal,
                            fields: { ...editModal.fields, [fieldKey]: e.target.value },
                          })
                        }
                        className="w-full rounded-xl border border-[#C59B6D]/45 bg-white px-3.5 py-2.5"
                      >
                        {Object.entries(COLOR_TONE_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  );
                }

                if (fieldKey === "space") {
                  return (
                    <label key={fieldKey} className="block space-y-1">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#6E635E]">
                        Không gian
                      </span>
                      <select
                        value={val}
                        onChange={(e) =>
                          setEditModal({
                            ...editModal,
                            fields: { ...editModal.fields, [fieldKey]: e.target.value },
                          })
                        }
                        className="w-full rounded-xl border border-[#C59B6D]/45 bg-white px-3.5 py-2.5"
                      >
                        {Object.entries(SPACE_MODE_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </label>
                  );
                }

                const isLongText =
                  fieldKey === "description" ||
                  fieldKey === "subheadline" ||
                  fieldKey === "subtitle" ||
                  fieldKey === "shortDesc" ||
                  fieldKey === "bio" ||
                  fieldKey === "quote";

                const isNumber = fieldKey === "priceMin" || fieldKey === "priceMax";

                const fieldLabelMap: Record<string, string> = {
                  eyebrow: "Dòng nhãn trên",
                  headline: "Tiêu đề chính",
                  subheadline: "Câu dẫn phụ",
                  name: "Tên dịch vụ / nhóm *",
                  shortName: "Tên viết gọn (hiện trên Menu / Tab)",
                  title: "Tiêu đề / Tên bài hát *",
                  artist: "Ca sĩ / Phiên bản",
                  code: "Mã mẫu",
                  collection: "Tên bộ sưu tập",
                  tagline: "Câu giới thiệu ngắn",
                  subtitle: "Mô tả ngắn",
                  specs: "Thông số kích thước / quy mô",
                  location: "Địa điểm / Quy mô",
                  areaSpec: "Diện tích / Địa hình",
                  setupDuration: "Thời gian thi công",
                  description: "Mô tả chi tiết",
                  shortDesc: "Mô tả ngắn dịch vụ",
                  priceMin: "Đơn giá tối thiểu (VNĐ)",
                  priceMax: "Đơn giá tối đa (VNĐ)",
                  priceDisplay: "Dòng hiển thị giá (bỏ trống sẽ tự tạo)",
                  materials: "Chất liệu & Vật tư",
                  dimensions: "Kích thước & Quy mô",
                  role: "Vai trò / Chuyên môn",
                  experience: "Kinh nghiệm",
                  bio: "Giới thiệu",
                  coupleName: "Tên cặp đôi / Gia đình *",
                  eventTitle: "Sự kiện đã tổ chức",
                  quote: "Lời nhận xét *",
                };

                return (
                  <label key={fieldKey} className="block space-y-1">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#6E635E]">
                      {fieldLabelMap[fieldKey] ?? fieldKey}
                    </span>
                    {isLongText ? (
                      <textarea
                        rows={3}
                        value={val}
                        onChange={(e) =>
                          setEditModal({
                            ...editModal,
                            fields: { ...editModal.fields, [fieldKey]: e.target.value },
                          })
                        }
                        className="w-full rounded-xl border border-[#C59B6D]/45 bg-white px-3.5 py-2"
                      />
                    ) : (
                      <input
                        type={isNumber ? "number" : "text"}
                        step={isNumber ? 100000 : undefined}
                        value={val}
                        onChange={(e) =>
                          setEditModal({
                            ...editModal,
                            fields: { ...editModal.fields, [fieldKey]: e.target.value },
                          })
                        }
                        className="w-full rounded-xl border border-[#C59B6D]/45 bg-white px-3.5 py-2"
                      />
                    )}
                  </label>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#C59B6D]/25">
              <button
                type="button"
                onClick={() => setEditModal(null)}
                className="rounded-full border border-[#3A322F]/25 px-5 py-2 text-xs font-medium text-[#3A322F] cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="btn-shimmer inline-flex items-center gap-1.5 rounded-full px-6 py-2 text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                {savingEdit
                  ? "Đang lưu..."
                  : editModal.mode === "create"
                  ? "Tạo & Hiển Thị Ngay"
                  : "Lưu thay đổi"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
