export function formatVnd(amount: number): string {
  if (!Number.isFinite(amount)) return "0 ₫";
  return new Intl.NumberFormat("vi-VN").format(Math.round(amount)) + " ₫";
}

export function formatMillions(amount: number): string {
  const mil = amount / 1_000_000;
  if (mil >= 1) {
    const formatted = Number.isInteger(mil) ? mil.toString() : mil.toFixed(1).replace(/\.0$/, "");
    return `${formatted} triệu`;
  }
  return formatVnd(amount);
}

export function buildZaloMessageUrl(zaloPhone: string, message: string): string {
  const digits = zaloPhone.replace(/\D/g, "");
  // Zalo supports https://zalo.me/<phone> cleanly on mobile & desktop
  const base = `https://zalo.me/${digits || "0376015556"}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export const COLOR_TONE_LABELS: Record<string, { label: string; swatch: string }> = {
  "kem-trang": { label: "Kem / Trắng", swatch: "#F5EFE4" },
  "do-do": { label: "Đỏ Đô Truyền Thống", swatch: "#8C2D2D" },
  "hong-phan": { label: "Hồng Phấn Dịu", swatch: "#D8A7A7" },
  "vang-dong": { label: "Vàng Đồng Champagne", swatch: "#C59B6D" },
};

export const GALLERY_CATEGORY_LABELS: Record<string, string> = {
  "rap-voan": "Rạp voan",
  "cong-hoa": "Cổng hoa",
  "ban-ghe-gia-tien": "Bàn ghế & Gia tiên",
  "san-khau-phao-sang": "Sân khấu & Pháo sáng",
  "sinh-nhat-su-kien": "Sinh nhật & Sự kiện",
};

export const SPACE_MODE_LABELS: Record<string, string> = {
  day: "Tiệc ban ngày",
  night: "Tiệc buổi tối",
};
