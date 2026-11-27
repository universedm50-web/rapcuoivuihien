import { NextRequest, NextResponse } from "next/server";
import { readCmsData, writeCmsData } from "@/lib/cms";
import type { QuoteLead } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = readCmsData();
  return NextResponse.json({ leads: data.leads }, { status: 200 });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const customerName = String(body.customerName ?? "").trim();
    const phone = String(body.phone ?? "").trim();

    if (!customerName || !phone) {
      return NextResponse.json(
        { error: "Vui lòng nhập đầy đủ Họ tên và Số điện thoại / Zalo." },
        { status: 400 }
      );
    }

    const data = readCmsData();
    const newLead: QuoteLead = {
      id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      customerName,
      phone,
      eventDate: String(body.eventDate ?? ""),
      tableCount: Math.max(1, Number(body.tableCount) || 20),
      selectedServiceIds: Array.isArray(body.selectedServiceIds) ? body.selectedServiceIds : [],
      selectedServiceNames: Array.isArray(body.selectedServiceNames) ? body.selectedServiceNames : [],
      selectedPackageName: body.selectedPackageName ? String(body.selectedPackageName) : undefined,
      estimatedMin: Number(body.estimatedMin) || 0,
      estimatedMax: Number(body.estimatedMax) || 0,
      notes: String(body.notes ?? "").trim(),
      status: "new",
      createdAt: new Date().toISOString(),
    };

    data.leads = [newLead, ...data.leads];
    writeCmsData(data);

    return NextResponse.json({ ok: true, lead: newLead }, { status: 201 });
  } catch (error) {
    console.error("POST /api/leads error:", error);
    return NextResponse.json({ error: "Không thể gửi yêu cầu dự toán" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status } = body as { id?: string; status?: QuoteLead["status"] };
    if (!id || !status) {
      return NextResponse.json({ error: "Thiếu mã khách hàng hoặc trạng thái" }, { status: 400 });
    }
    const data = readCmsData();
    data.leads = data.leads.map((lead) => (lead.id === id ? { ...lead, status } : lead));
    writeCmsData(data);
    return NextResponse.json({ ok: true, leads: data.leads }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/leads error:", error);
    return NextResponse.json({ error: "Không thể cập nhật trạng thái" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Thiếu mã yêu cầu cần xóa" }, { status: 400 });
    }
    const data = readCmsData();
    data.leads = data.leads.filter((lead) => lead.id !== id);
    writeCmsData(data);
    return NextResponse.json({ ok: true, leads: data.leads }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/leads error:", error);
    return NextResponse.json({ error: "Không thể xóa yêu cầu" }, { status: 500 });
  }
}
