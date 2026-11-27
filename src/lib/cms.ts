import fs from "node:fs";
import path from "node:path";
import type { CmsDatabase } from "./types";
import { DEFAULT_CMS_DATA } from "./default-data";

const DATA_DIR = path.resolve(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "cms-db.json");

function ensureDbFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_CMS_DATA, null, 2), "utf8");
  }
}

export function readCmsData(): CmsDatabase {
  ensureDbFile();
  try {
    const raw = fs.readFileSync(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<CmsDatabase>;
    return {
      ...DEFAULT_CMS_DATA,
      ...parsed,
      brand: { ...DEFAULT_CMS_DATA.brand, ...(parsed.brand ?? {}) },
      hero: { ...DEFAULT_CMS_DATA.hero, ...(parsed.hero ?? {}) },
      music: { ...DEFAULT_CMS_DATA.music, ...(parsed.music ?? {}) },
      serviceGroups: parsed.serviceGroups ?? DEFAULT_CMS_DATA.serviceGroups,
      services: parsed.services ?? DEFAULT_CMS_DATA.services,
      lookbook: parsed.lookbook ?? DEFAULT_CMS_DATA.lookbook,
      gallery: parsed.gallery ?? DEFAULT_CMS_DATA.gallery,
      beforeAfter: parsed.beforeAfter ?? DEFAULT_CMS_DATA.beforeAfter,
      packages: parsed.packages ?? DEFAULT_CMS_DATA.packages,
      individualPrices: parsed.individualPrices ?? DEFAULT_CMS_DATA.individualPrices,
      testimonials: parsed.testimonials ?? DEFAULT_CMS_DATA.testimonials,
      team: parsed.team ?? DEFAULT_CMS_DATA.team,
      leads: parsed.leads ?? DEFAULT_CMS_DATA.leads,
    };
  } catch {
    return DEFAULT_CMS_DATA;
  }
}

export function writeCmsData(data: CmsDatabase): void {
  ensureDbFile();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
}
