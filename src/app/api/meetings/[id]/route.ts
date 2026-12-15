import { NextResponse } from "next/server";
import { db } from "@/db";
import { meetings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { validId } from "@/lib/validation";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!validId(id)) return NextResponse.json({ error: "ID pertemuan tidak valid." }, { status: 400 });
  try {
    const body = await request.json();
    const update: { title?: string; date?: string; status?: string; notes?: string } = {};
    if (typeof body.title === "string" && body.title.trim()) update.title = body.title.trim().slice(0, 160);
    if (typeof body.notes === "string") update.notes = body.notes.slice(0, 10000);
    if (["completed", "ongoing", "upcoming"].includes(body.status)) update.status = body.status;
    if (typeof body.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date) && !Number.isNaN(new Date(body.date).getTime())) update.date = body.date;
    if (Object.keys(update).length === 0) return NextResponse.json({ error: "Tidak ada perubahan yang valid." }, { status: 400 });
    const [meeting] = await db.update(meetings).set(update).where(eq(meetings.id, id)).returning();
    if (!meeting) return NextResponse.json({ error: "Pertemuan tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ meeting });
  } catch (error) {
    console.error("PATCH meeting:", error);
    return NextResponse.json({ error: "Pertemuan gagal diperbarui." }, { status: 500 });
  }
}
