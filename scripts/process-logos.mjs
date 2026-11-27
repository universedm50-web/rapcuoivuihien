import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const UPLOAD_DIR =
  "C:/Users/kelua/.gemini/antigravity/brain/eaec80e2-a649-4d08-8f44-239060466dc4/.user_uploaded";
const OUT_DIR = path.resolve(process.cwd(), "public/brand");
fs.mkdirSync(OUT_DIR, { recursive: true });

/**
 * Extracts a clean anti-aliased transparent PNG from a solid-background logo image,
 * masks away any corner watermark sparkle, unpremultiplies edge color to prevent halos,
 * and trims tightly with balanced breathing padding.
 */
async function extractTransparentLogo({
  inputFile,
  outputFile,
  cropBox,
  maskBottomRight = true,
  lowThreshold = 12,
  highThreshold = 58,
  padding = 14,
  targetHeight,
}) {
  const inputPath = path.join(UPLOAD_DIR, inputFile);
  let pipeline = sharp(inputPath);
  const meta = await pipeline.metadata();
  const origW = meta.width;
  const origH = meta.height;

  if (cropBox) {
    pipeline = pipeline.extract({
      left: Math.round(origW * cropBox.left),
      top: Math.round(origH * cropBox.top),
      width: Math.round(origW * cropBox.width),
      height: Math.round(origH * cropBox.height),
    });
  }

  const { data, info } = await pipeline
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;

  // Sample average background from top-left 12x12 patch
  let bgR = 0,
    bgG = 0,
    bgB = 0,
    sampleCount = 0;
  for (let y = 4; y < Math.min(16, height); y++) {
    for (let x = 4; x < Math.min(16, width); x++) {
      const idx = (y * width + x) * channels;
      bgR += data[idx];
      bgG += data[idx + 1];
      bgB += data[idx + 2];
      sampleCount++;
    }
  }
  bgR /= sampleCount;
  bgG /= sampleCount;
  bgB /= sampleCount;

  const out = Buffer.from(data);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * channels;

      // Mask bottom-right AI sparkle mark
      if (maskBottomRight && x > width * 0.88 && y > height * 0.82) {
        out[idx + 3] = 0;
        continue;
      }

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      const dr = r - bgR;
      const dg = g - bgG;
      const db = b - bgB;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);

      if (dist <= lowThreshold) {
        out[idx + 3] = 0;
      } else if (dist < highThreshold) {
        const alpha = (dist - lowThreshold) / (highThreshold - lowThreshold);
        // Unpremultiply against background color to eliminate halo
        const ur = Math.max(0, Math.min(255, Math.round((r - (1 - alpha) * bgR) / alpha)));
        const ug = Math.max(0, Math.min(255, Math.round((g - (1 - alpha) * bgG) / alpha)));
        const ub = Math.max(0, Math.min(255, Math.round((b - (1 - alpha) * bgB) / alpha)));
        out[idx] = ur;
        out[idx + 1] = ug;
        out[idx + 2] = ub;
        out[idx + 3] = Math.round(alpha * 255);
      } else {
        out[idx + 3] = 255;
      }
    }
  }

  // Find tight bounding box of non-transparent pixels
  let minX = width,
    minY = height,
    maxX = 0,
    maxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = out[(y * width + x) * channels + 3];
      if (a > 12) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  const cropLeft = Math.max(0, minX - padding);
  const cropTop = Math.max(0, minY - padding);
  const cropW = Math.min(width - cropLeft, maxX - minX + 1 + padding * 2);
  const cropH = Math.min(height - cropTop, maxY - minY + 1 + padding * 2);

  let finalPipe = sharp(out, {
    raw: { width, height, channels },
  }).extract({ left: cropLeft, top: cropTop, width: cropW, height: cropH });

  if (targetHeight) {
    finalPipe = finalPipe.resize({ height: targetHeight, withoutEnlargement: true });
  }

  const outPath = path.join(OUT_DIR, outputFile);
  await finalPipe.png({ compressionLevel: 9 }).toFile(outPath);
  const outMeta = await sharp(outPath).metadata();
  console.log(`Saved ${outputFile}: ${outMeta.width}x${outMeta.height}`);
  return outPath;
}

async function run() {
  // 1. Horizontal logo for Light background (Header)
  await extractTransparentLogo({
    inputFile: "media_1795708865671_7a302862.jpg",
    outputFile: "logo-horizontal-light.png",
    lowThreshold: 12,
    highThreshold: 55,
    padding: 10,
    targetHeight: 240,
  });

  // 2. Horizontal logo for Dark background (Hero & Footer)
  await extractTransparentLogo({
    inputFile: "media_1795708865502_ef1a5f06.jpg",
    outputFile: "logo-horizontal-dark.png",
    lowThreshold: 12,
    highThreshold: 150,
    padding: 10,
    targetHeight: 240,
  });

  // 3. Vertical logo for About page (Light background)
  await extractTransparentLogo({
    inputFile: "media_1795708865447_2aec8693.jpg",
    outputFile: "logo-vertical-light.png",
    lowThreshold: 12,
    highThreshold: 55,
    padding: 18,
    targetHeight: 680,
  });

  // 4. VH Icon on Light background (transparent gold/blush monogram)
  const iconLightPath = await extractTransparentLogo({
    inputFile: "media_1795708865582_82731e0a.jpg",
    outputFile: "icon-vh-light.png",
    cropBox: { left: 0.2, top: 0.14, width: 0.6, height: 0.56 },
    maskBottomRight: false,
    lowThreshold: 12,
    highThreshold: 52,
    padding: 16,
    targetHeight: 420,
  });

  // 5. VH Icon on Dark background (cropping out bottom gradient + sparkle)
  const iconDarkPath = await extractTransparentLogo({
    inputFile: "media_1795708865397_de0556f2.jpg",
    outputFile: "icon-vh-dark.png",
    cropBox: { left: 0.2, top: 0.14, width: 0.6, height: 0.54 },
    maskBottomRight: false,
    lowThreshold: 12,
    highThreshold: 140,
    padding: 16,
    targetHeight: 420,
  });

  // 6. Auto-Watermark VH PNG (luminous champagne-ivory semi-transparent emblem for sharp compositing)
  const wmData = await sharp(iconDarkPath)
    .resize({ width: 220, height: 220, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const wmBuf = Buffer.from(wmData.data);
  for (let i = 0; i < wmBuf.length; i += 4) {
    const a = wmBuf[i + 3];
    if (a > 0) {
      // Soft luminous ivory-champagne tint for clean legibility on day & night photos
      wmBuf[i] = Math.min(255, Math.round(wmBuf[i] * 0.45 + 250 * 0.55));
      wmBuf[i + 1] = Math.min(255, Math.round(wmBuf[i + 1] * 0.45 + 244 * 0.55));
      wmBuf[i + 2] = Math.min(255, Math.round(wmBuf[i + 2] * 0.45 + 232 * 0.55));
      wmBuf[i + 3] = Math.round(a * 0.58);
    }
  }
  await sharp(wmBuf, {
    raw: { width: wmData.info.width, height: wmData.info.height, channels: 4 },
  })
    .png()
    .toFile(path.join(OUT_DIR, "watermark-vh.png"));
  console.log("Saved watermark-vh.png");

  // 7. Luxury square Favicon (512x512 on #3A322F background) for Next.js app/icon.png
  const resizedIcon = await sharp(iconDarkPath)
    .resize({ width: 410, height: 410, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  const appDir = path.resolve(process.cwd(), "src/app");
  fs.mkdirSync(appDir, { recursive: true });

  await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 4,
      background: { r: 58, g: 50, b: 47, alpha: 1 },
    },
  })
    .composite([{ input: resizedIcon, gravity: "center" }])
    .png()
    .toFile(path.join(appDir, "icon.png"));
  console.log("Saved src/app/icon.png (favicon)");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
