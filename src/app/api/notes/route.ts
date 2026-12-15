import { NextResponse } from "next/server";
import { db } from "@/db";
import { notes } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getNotes } from "@/lib/course-service";
import { validId } from "@/lib/validation";

export async function GET() {
  return NextResponse.json({ notes: await getNotes() });
}

export async function POST(request: Request) {
  try {
    const input = await request.json();
    if (typeof input.title !== "string" || !input.title.trim() || typeof input.content !== "string" || !input.content.trim()) return NextResponse.json({ error: "Judul dan isi catatan wajib diisi." }, { status: 400 });
    const courseId = input.courseId && validId(input.courseId) ? input.courseId : null;
    const [note] = await db.insert(notes).values({ title: input.title.trim().slice(0, 150), content: input.content.trim().slice(0, 10000), courseId }).returning();
    return NextResponse.json({ note: { ...note, createdAt: note.createdAt.toISOString() } }, { status: 201 });
  } catch (error) {
    console.error("POST note:", error);
    return NextResponse.json({ error: "Catatan gagal disimpan." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id || !validId(id)) return NextResponse.json({ error: "ID catatan tidak valid." }, { status: 400 });
  await db.delete(notes).where(eq(notes.id, id));
  return NextResponse.json({ success: true });
}
