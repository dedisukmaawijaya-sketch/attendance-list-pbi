import { NextResponse } from "next/server";
import { db } from "@/db";
import { courses, meetings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getCourse } from "@/lib/course-service";
import { validId, validateCourse } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  const { id } = await context.params;
  if (!validId(id)) return NextResponse.json({ error: "ID mata kuliah tidak valid." }, { status: 400 });
  try {
    const input = validateCourse(await request.json());
    if (!input) return NextResponse.json({ error: "Periksa kembali data mata kuliah dan jadwal." }, { status: 400 });
    const current = await getCourse(id);
    if (!current) return NextResponse.json({ error: "Mata kuliah tidak ditemukan." }, { status: 404 });
    await db.transaction(async (tx) => {
      await tx.update(courses).set(input).where(eq(courses.id, id));
      if (input.startDate !== current.startDate) {
        const start = new Date(`${input.startDate}T12:00:00Z`);
        for (const meeting of current.meetings) {
          const date = new Date(start);
          date.setUTCDate(date.getUTCDate() + (meeting.number - 1) * 7);
          await tx.update(meetings).set({ date: date.toISOString().slice(0, 10) }).where(eq(meetings.id, meeting.id));
        }
      }
    });
    return NextResponse.json({ course: await getCourse(id) });
  } catch (error) {
    console.error("PATCH course:", error);
    return NextResponse.json({ error: "Perubahan gagal disimpan." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: Context) {
  const { id } = await context.params;
  if (!validId(id)) return NextResponse.json({ error: "ID mata kuliah tidak valid." }, { status: 400 });
  try {
    const deleted = await db.delete(courses).where(eq(courses.id, id)).returning({ id: courses.id });
    if (!deleted.length) return NextResponse.json({ error: "Mata kuliah tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE course:", error);
    return NextResponse.json({ error: "Mata kuliah gagal dihapus." }, { status: 500 });
  }
}
