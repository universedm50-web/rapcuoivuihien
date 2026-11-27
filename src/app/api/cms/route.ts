import { NextRequest, NextResponse } from "next/server";
import { readCmsData, writeCmsData } from "@/lib/cms";
import type { CmsDatabase } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = readCmsData();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("GET /api/cms error:", error);
    return NextResponse.json({ error: "Không thể tải dữ liệu CMS" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<CmsDatabase>;
    const current = readCmsData();
    const updated: CmsDatabase = {
      ...current,
      ...body,
      brand: body.brand ? { ...current.brand, ...body.brand } : current.brand,
      hero: body.hero ? { ...current.hero, ...body.hero } : current.hero,
      music: body.music ? { ...current.music, ...body.music } : current.music,
    };
    writeCmsData(updated);
    return NextResponse.json({ ok: true, data: updated }, { status: 200 });
  } catch (error) {
    console.error("PUT /api/cms error:", error);
    return NextResponse.json({ error: "Không thể lưu cập nhật CMS" }, { status: 500 });
  }
}
