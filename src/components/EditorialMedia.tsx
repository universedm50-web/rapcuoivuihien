"use client";

import React from "react";
import type { ColorTone, PlaceholderVariant, SpaceMode } from "@/lib/types";
import { Play } from "lucide-react";

interface EditorialMediaProps {
  imageUrl?: string | null;
  alt: string;
  variant?: PlaceholderVariant;
  space?: SpaceMode;
  tone?: ColorTone;
  code?: string;
  caption?: string;
  mediaType?: "image" | "video";
  showWatermark?: boolean;
  compact?: boolean;
  className?: string;
  imgClassName?: string;
}

const PALETTES: Record<
  PlaceholderVariant,
  { bg: string; accent: string; ink: string; label: string; dark: boolean }
> = {
  "hero-cinematic": {
    bg: "radial-gradient(ellipse at 72% 28%, #59493E 0%, #3A322F 48%, #211B19 100%)",
    accent: "#DFC29D",
    ink: "#FAF7F2",
    label: "Video / Ảnh Hero Toàn Màn Hình",
    dark: true,
  },
  "day-tent": {
    bg: "linear-gradient(155deg, #FBF8F3 0%, #EFE6D8 52%, #E3D3BE 100%)",
    accent: "#C59B6D",
    ink: "#3A322F",
    label: "Rạp Voan Nắng Chiều",
    dark: false,
  },
  "night-stage": {
    bg: "radial-gradient(circle at 50% 34%, #57453A 0%, #3A322F 55%, #231D1B 100%)",
    accent: "#DFC29D",
    ink: "#FAF7F2",
    label: "Sân Khấu Tiệc Đêm & Pháo Sáng",
    dark: true,
  },
  "floral-gate": {
    bg: "linear-gradient(160deg, #FDF8F6 0%, #F4E6E3 55%, #E7D2CC 100%)",
    accent: "#C59B6D",
    ink: "#3A322F",
    label: "Cổng Hoa Thiết Kế Độc Bản",
    dark: false,
  },
  ancestral: {
    bg: "linear-gradient(155deg, #FBF5F1 0%, #EEDBD2 54%, #DFC2B5 100%)",
    accent: "#A85D52",
    ink: "#3A322F",
    label: "Lễ Gia Tiên & Đám Hỏi",
    dark: false,
  },
  banquet: {
    bg: "linear-gradient(155deg, #FAF7F2 0%, #F0E8DC 55%, #E2D5C2 100%)",
    accent: "#C59B6D",
    ink: "#3A322F",
    label: "Bàn Tiệc Tiffany Champagne",
    dark: false,
  },
  "sound-light": {
    bg: "radial-gradient(circle at 30% 25%, #5C4B3B 0%, #3A322F 58%, #221D1B 100%)",
    accent: "#DFC29D",
    ink: "#FAF7F2",
    label: "Âm Thanh Line-Array & Ánh Sáng",
    dark: true,
  },
  "mc-stage": {
    bg: "linear-gradient(155deg, #4B3E39 0%, #342B28 60%, #241E1C 100%)",
    accent: "#DFC29D",
    ink: "#FAF7F2",
    label: "MC & Điều Phối Lễ Cưới",
    dark: true,
  },
  fireworks: {
    bg: "radial-gradient(circle at 50% 60%, #6A523B 0%, #3A322F 52%, #1E1917 100%)",
    accent: "#F0D3A8",
    ink: "#FAF7F2",
    label: "Pháo Sáng Điện & Khói Lạnh",
    dark: true,
  },
  birthday: {
    bg: "linear-gradient(155deg, #FDF7F7 0%, #F4E4E4 55%, #E8D2D0 100%)",
    accent: "#C59B6D",
    ink: "#3A322F",
    label: "Sinh Nhật & Sự Kiện Gia Đình",
    dark: false,
  },
  cake: {
    bg: "linear-gradient(155deg, #FCF8F5 0%, #F3E9E2 55%, #E6D5CA 100%)",
    accent: "#C59B6D",
    ink: "#3A322F",
    label: "Bánh Cưới & Sinh Nhật Nghệ Thuật",
    dark: false,
  },
  accessories: {
    bg: "linear-gradient(155deg, #F9F5EE 0%, #ECE2D3 55%, #DECDB8 100%)",
    accent: "#C59B6D",
    ink: "#3A322F",
    label: "Phụ Kiện & Thiết Bị Sự Kiện",
    dark: false,
  },
  "before-yard": {
    bg: "linear-gradient(180deg, #E5E1DB 0%, #D4CEC5 52%, #BEB7AC 100%)",
    accent: "#7A7168",
    ink: "#3A322F",
    label: "Hiện Trạng Mặt Bằng Sân Trống",
    dark: false,
  },
  "after-tent": {
    bg: "linear-gradient(155deg, #FCF8F0 0%, #EFE2CC 50%, #DFC6A2 100%)",
    accent: "#C59B6D",
    ink: "#3A322F",
    label: "Không Gian Rạp Cưới Sau Thi Công",
    dark: false,
  },
  team: {
    bg: "linear-gradient(155deg, #F6F0E7 0%, #E7DBC9 55%, #D5C1A7 100%)",
    accent: "#A67E52",
    ink: "#3A322F",
    label: "Đội Ngũ Tác Nghiệp Vui Hiền",
    dark: false,
  },
  couple: {
    bg: "linear-gradient(155deg, #FBF4F3 0%, #F0DFDD 55%, #E4CBC7 100%)",
    accent: "#C59B6D",
    ink: "#3A322F",
    label: "Khoảnh Khắc Gia Đình",
    dark: false,
  },
};

function ArchitecturalMotif({
  variant,
  stroke,
  isNight,
}: {
  variant: PlaceholderVariant;
  stroke: string;
  isNight: boolean;
}) {
  if (variant === "before-yard") {
    return (
      <svg
        viewBox="0 0 600 400"
        fill="none"
        className="absolute inset-0 h-full w-full opacity-55"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {/* Architectural floor grid perspective */}
        <line x1="0" y1="245" x2="600" y2="245" stroke={stroke} strokeWidth="1" strokeDasharray="4 4" />
        <line x1="300" y1="245" x2="40" y2="400" stroke={stroke} strokeWidth="0.9" />
        <line x1="300" y1="245" x2="180" y2="400" stroke={stroke} strokeWidth="0.9" />
        <line x1="300" y1="245" x2="300" y2="400" stroke={stroke} strokeWidth="0.9" />
        <line x1="300" y1="245" x2="420" y2="400" stroke={stroke} strokeWidth="0.9" />
        <line x1="300" y1="245" x2="560" y2="400" stroke={stroke} strokeWidth="0.9" />
        <line x1="80" y1="285" x2="520" y2="285" stroke={stroke} strokeWidth="0.7" />
        <line x1="40" y1="335" x2="560" y2="335" stroke={stroke} strokeWidth="0.7" />
        {/* Empty courtyard outline */}
        <rect x="130" y="135" width="340" height="110" stroke={stroke} strokeWidth="1" strokeDasharray="6 6" />
        <path d="M130 245 L130 165 L220 165 L220 245" stroke={stroke} strokeWidth="0.9" />
        <path d="M390 245 L390 175 L470 175 L470 245" stroke={stroke} strokeWidth="0.9" />
        <circle cx="95" cy="195" r="28" stroke={stroke} strokeWidth="0.9" strokeDasharray="3 4" />
        <line x1="95" y1="223" x2="95" y2="245" stroke={stroke} strokeWidth="1" />
      </svg>
    );
  }

  if (variant === "after-tent" || variant === "day-tent") {
    return (
      <svg
        viewBox="0 0 600 400"
        fill="none"
        className="absolute inset-0 h-full w-full opacity-55"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {/* Grand Silk Tent Drapery & Chandeliers */}
        <path d="M40 70 Q170 155 300 95 Q430 155 560 70" stroke={stroke} strokeWidth="1.2" />
        <path d="M40 95 Q175 185 300 120 Q425 185 560 95" stroke={stroke} strokeWidth="0.85" />
        <path d="M100 350 L100 115 Q300 30 500 115 L500 350" stroke={stroke} strokeWidth="1.1" />
        <path d="M180 350 L180 175 A120 120 0 0 1 420 175 L420 350" stroke={stroke} strokeWidth="1" />
        {/* Crystal chandelier silhouette */}
        <line x1="300" y1="68" x2="300" y2="128" stroke={stroke} strokeWidth="1" />
        <path d="M268 128 Q300 148 332 128" stroke={stroke} strokeWidth="1.1" />
        <path d="M276 138 Q300 162 324 138" stroke={stroke} strokeWidth="0.9" />
        <circle cx="300" cy="166" r="3" fill={stroke} />
        {/* Warm sunbeams */}
        <circle cx="300" cy="130" r="92" stroke={stroke} strokeWidth="0.6" strokeDasharray="2 6" />
      </svg>
    );
  }

  if (variant === "night-stage" || variant === "fireworks" || variant === "sound-light" || isNight) {
    return (
      <svg
        viewBox="0 0 600 400"
        fill="none"
        className="absolute inset-0 h-full w-full opacity-60"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {/* Stage arch & cold firework fountains */}
        <path d="M140 330 L140 165 A160 145 0 0 1 460 165 L460 330" stroke={stroke} strokeWidth="1.1" />
        <path d="M165 330 L165 178 A135 122 0 0 1 435 178 L435 330" stroke={stroke} strokeWidth="0.7" />
        <line x1="70" y1="330" x2="530" y2="330" stroke={stroke} strokeWidth="1.1" />
        {/* Light beams */}
        <path d="M110 40 L250 325" stroke={stroke} strokeWidth="0.6" opacity="0.55" />
        <path d="M490 40 L350 325" stroke={stroke} strokeWidth="0.6" opacity="0.55" />
        {/* Cold fireworks sparkles */}
        <path d="M180 328 Q172 245 148 190 M180 328 Q182 245 180 175 M180 328 Q190 250 212 200" stroke={stroke} strokeWidth="0.8" strokeDasharray="2 5" />
        <path d="M420 328 Q410 250 388 200 M420 328 Q418 245 420 175 M420 328 Q428 245 452 190" stroke={stroke} strokeWidth="0.8" strokeDasharray="2 5" />
        {/* Fairy light stars */}
        {[
          [110, 95],
          [185, 72],
          [300, 58],
          [415, 72],
          [490, 95],
          [245, 130],
          [355, 130],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={i % 2 === 0 ? 2.4 : 1.5} fill={stroke} />
        ))}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 600 400"
      fill="none"
      className="absolute inset-0 h-full w-full opacity-50"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {/* Classic Editorial Luxury Botanical Arch */}
      <path d="M175 345 L175 170 A125 125 0 0 1 425 170 L425 345 Z" stroke={stroke} strokeWidth="1.15" />
      <path d="M190 345 L190 175 A110 110 0 0 1 410 175 L410 345" stroke={stroke} strokeWidth="0.7" />
      {/* Delicate floral sprigs */}
      <path d="M175 275 Q140 245 135 205 M175 250 Q152 228 158 195" stroke={stroke} strokeWidth="0.9" />
      <path d="M425 275 Q460 245 465 205 M425 250 Q448 228 442 195" stroke={stroke} strokeWidth="0.9" />
      <circle cx="300" cy="88" r="2.2" fill={stroke} />
      <circle cx="268" cy="108" r="1.5" fill={stroke} />
      <circle cx="332" cy="108" r="1.5" fill={stroke} />
    </svg>
  );
}

export function EditorialMedia({
  imageUrl,
  alt,
  variant = "day-tent",
  space,
  tone,
  code,
  caption,
  mediaType = "image",
  showWatermark = true,
  compact = false,
  className = "",
  imgClassName = "",
}: EditorialMediaProps) {
  const palette = PALETTES[variant] ?? PALETTES["day-tent"];
  const isNight = space === "night" || palette.dark;

  // Apply subtle color tone tint override on sample frames
  const toneTint =
    tone === "do-do"
      ? "rgba(140, 45, 45, 0.14)"
      : tone === "hong-phan"
      ? "rgba(216, 167, 167, 0.18)"
      : tone === "vang-dong"
      ? "rgba(197, 155, 109, 0.16)"
      : "transparent";

  if (imageUrl) {
    const isVideoFile =
      mediaType === "video" || /\.(mp4|webm|mov)(\?|$)/i.test(imageUrl);

    return (
      <div className={`relative overflow-hidden bg-[#292321] ${className}`}>
        {isVideoFile ? (
          <video
            src={imageUrl}
            autoPlay
            loop
            muted
            playsInline
            className={`h-full w-full object-cover ${imgClassName}`}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={alt}
            loading="lazy"
            decoding="async"
            draggable={false}
            className={`h-full w-full object-cover select-none ${imgClassName}`}
          />
        )}

        {/* Watermark overlay on live photos if not already pre-watermarked */}
        {showWatermark && !imageUrl.startsWith("/uploads/") && !imageUrl.startsWith("/api/media/") && (
          <div className="pointer-events-none absolute bottom-3 right-3 z-10 opacity-55">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/watermark-vh.png"
              alt=""
              className="h-10 w-10 object-contain drop-shadow-sm"
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden select-none ${className}`}
      style={{ background: palette.bg }}
      role="img"
      aria-label={alt}
    >
      {/* Optional color tone atmospheric wash */}
      {toneTint !== "transparent" && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: `radial-gradient(circle at 50% 45%, ${toneTint} 0%, transparent 72%)` }}
        />
      )}

      {/* Subtle architectural / botanical line art */}
      <ArchitecturalMotif variant={variant} stroke={palette.accent} isNight={isNight} />

      {/* Delicate double editorial inner frame */}
      <div
        className="pointer-events-none absolute inset-3 sm:inset-4 border"
        style={{ borderColor: isNight ? "rgba(223,194,157,0.22)" : "rgba(197,155,109,0.28)" }}
      />

      {/* Center Editorial Plate */}
      <div className="relative z-10 flex flex-col items-center text-center px-5 max-w-[90%]">
        {mediaType === "video" && (
          <span
            className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-sm"
            style={{
              borderColor: "rgba(223,194,157,0.65)",
              backgroundColor: "rgba(58,50,47,0.48)",
              color: "#FAF7F2",
            }}
          >
            <Play className="h-4 w-4 ml-0.5 fill-current" />
          </span>
        )}

        {!compact && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={isNight ? "/brand/icon-vh-dark.png" : "/brand/icon-vh-light.png"}
            alt=""
            className="mb-2.5 h-12 w-12 sm:h-14 sm:w-14 object-contain opacity-85"
          />
        )}

        {code && (
          <span
            className="mb-1 text-[10px] font-medium uppercase tracking-[0.26em]"
            style={{ color: palette.accent }}
          >
            {code}
          </span>
        )}

        <p
          className={`font-editorial italic leading-snug ${
            compact ? "text-sm" : "text-base sm:text-lg"
          }`}
          style={{ color: palette.ink }}
        >
          {caption ?? palette.label}
        </p>

        {!compact && (
          <span
            className="mt-2 inline-block rounded-full border px-3 py-0.5 text-[10px] tracking-[0.14em] uppercase"
            style={{
              borderColor: isNight ? "rgba(223,194,157,0.32)" : "rgba(58,50,47,0.18)",
              color: isNight ? "rgba(250,247,242,0.72)" : "rgba(58,50,47,0.62)",
              backgroundColor: isNight ? "rgba(41,35,33,0.45)" : "rgba(250,247,242,0.65)",
            }}
          >
            Khung ảnh mẫu • Tải ảnh tại CMS
          </span>
        )}
      </div>

      {/* Automatic VH Watermark corner emblem */}
      {showWatermark && (
        <div className="pointer-events-none absolute bottom-3.5 right-3.5 z-10 flex items-center gap-1.5 opacity-60">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={isNight ? "/brand/watermark-vh.png" : "/brand/icon-vh-light.png"}
            alt=""
            className="h-7 w-7 sm:h-8 sm:w-8 object-contain"
          />
        </div>
      )}
    </div>
  );
}
