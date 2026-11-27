import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

export const dynamic = "force-dynamic";

const UPLOAD_DIR = path.resolve(process.cwd(), "public/uploads");
const WATERMARK_PATH = path.resolve(process.cwd(), "public/brand/watermark-vh.png");

function slugifyName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "media";
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const applyWatermark = String(formData.get("applyWatermark") ?? "true") !== "false";

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "Vui lòng chọn tệp ảnh hoặc video hợp lệ." }, { status: 400 });
    }

    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    const arrayBuffer = await file.arrayBuffer();
    const inputBuffer = Buffer.from(arrayBuffer);
    const originalSize = inputBuffer.length;
    const baseSlug = slugifyName(path.parse(file.name).name);
    const timestamp = Date.now();

    // Handle Wedding Background Audio (MP3, M4A, WAV, OGG)
    if (file.type.startsWith("audio/") || /\.(mp3|m4a|wav|ogg)$/i.test(file.name)) {
      if (originalSize > 15 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Tệp nhạc vượt quá 15MB. Vui lòng chọn file MP3 nhẹ hơn." },
          { status: 400 }
        );
      }
      const rawExt = path.extname(file.name).toLowerCase();
      const ext = [".mp3", ".m4a", ".wav", ".ogg"].includes(rawExt) ? rawExt : ".mp3";
      const fileName = `${timestamp}-${baseSlug}${ext}`;
      const outputPath = path.join(UPLOAD_DIR, fileName);
      fs.writeFileSync(outputPath, inputBuffer);

      return NextResponse.json({
        ok: true,
        mediaType: "audio",
        url: `/api/media/${fileName}`,
        originalSize,
        optimizedSize: originalSize,
        savingsPercent: 0,
        watermarked: false,
      });
    }

    // Handle Hero / Gallery MP4 or WebM video (< 10MB recommended, warn > 5MB in UI)
    if (file.type.startsWith("video/")) {
      if (originalSize > 15 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Video vượt quá 15MB. Nên nén video quay chậm dưới 5MB để tối ưu tốc độ tải trang." },
          { status: 400 }
        );
      }
      const ext = file.type.includes("webm") ? ".webm" : ".mp4";
      const fileName = `${timestamp}-${baseSlug}${ext}`;
      const outputPath = path.join(UPLOAD_DIR, fileName);
      fs.writeFileSync(outputPath, inputBuffer);

      return NextResponse.json({
        ok: true,
        mediaType: "video",
        url: `/api/media/${fileName}`,
        originalSize,
        optimizedSize: originalSize,
        savingsPercent: 0,
        watermarked: false,
      });
    }

    // Handle Image -> Automatic WebP compression + Automatic VH Watermark compositing
    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Định dạng không hỗ trợ. Vui lòng chọn ảnh (JPG, PNG, WebP) hoặc video (MP4, WebM)." },
        { status: 400 }
      );
    }

    let pipeline = sharp(inputBuffer).rotate().resize({
      width: 1920,
      height: 1920,
      fit: "inside",
      withoutEnlargement: true,
    });

    const resizedBuffer = await pipeline.toBuffer();
    const meta = await sharp(resizedBuffer).metadata();
    const imgW = meta.width ?? 1200;
    const imgH = meta.height ?? 800;

    let finalPipe = sharp(resizedBuffer);
    let watermarkApplied = false;

    if (applyWatermark && fs.existsSync(WATERMARK_PATH)) {
      const wmSize = Math.max(72, Math.min(200, Math.round(Math.min(imgW, imgH) * 0.17)));
      const margin = Math.max(18, Math.round(wmSize * 0.18));

      const wmBuffer = await sharp(WATERMARK_PATH)
        .resize({ width: wmSize, height: wmSize, fit: "inside" })
        .png()
        .toBuffer();

      const wmMeta = await sharp(wmBuffer).metadata();
      const wmW = wmMeta.width ?? wmSize;
      const wmH = wmMeta.height ?? wmSize;

      finalPipe = finalPipe.composite([
        {
          input: wmBuffer,
          left: Math.max(0, imgW - wmW - margin),
          top: Math.max(0, imgH - wmH - margin),
        },
      ]);
      watermarkApplied = true;
    }

    const webpBuffer = await finalPipe.webp({ quality: 82, effort: 5 }).toBuffer();
    const fileName = `${timestamp}-${baseSlug}.webp`;
    const outputPath = path.join(UPLOAD_DIR, fileName);
    fs.writeFileSync(outputPath, webpBuffer);

    const optimizedSize = webpBuffer.length;
    const savingsPercent =
      originalSize > 0 ? Math.max(0, Math.round(((originalSize - optimizedSize) / originalSize) * 100)) : 0;

    return NextResponse.json({
      ok: true,
      mediaType: "image",
      url: `/api/media/${fileName}`,
      originalSize,
      optimizedSize,
      savingsPercent,
      width: imgW,
      height: imgH,
      watermarked: watermarkApplied,
    });
  } catch (error) {
    console.error("POST /api/upload error:", error);
    return NextResponse.json({ error: "Lỗi xử lý nén WebP / đóng dấu ảnh." }, { status: 500 });
  }
}
