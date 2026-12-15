import { NextResponse } from "next/server";
import { db } from "@/db";
import { assignments, courses } from "@/db/schema";
import { eq } from "drizzle-orm";
import { validId } from "@/lib/validation";
import { validateAssignment } from "@/lib/assignment-validation";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  const { id } = await context.params;
  if (!validId(id)) return NextResponse.json({ error: "ID tugas tidak valid." }, { status: 400 });
  try {
    const input = validateAssignment(await request.json());
    if (!input) return NextResponse.json({ error: "Periksa kembali data tugas." }, { status: 400 });
    const [course] = await db.select({ id: courses.id }).from(courses).where(eq(courses.id, input.courseId));
    if (!course) return NextResponse.json({ error: "Mata kuliah tidak ditemukan." }, { status: 404 });
    const [assignment] = await db.update(assignments).set(input).where(eq(assignments.id, id)).returning();
    if (!assignment) return NextResponse.json({ error: "Tugas tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ assignment: { ...assignment, createdAt: assignment.createdAt.toISOString() } });
  } catch (error) { console.error("PATCH assignment:", error); return NextResponse.json({ error: "Perubahan tugas gagal disimpan." }, { status: 500 }); }
}

export async function DELETE(_request: Request, context: Context) {
  const { id } = await context.params;
  if (!validId(id)) return NextResponse.json({ error: "ID tugas tidak valid." }, { status: 400 });
  try {
    const result = await db.delete(assignments).where(eq(assignments.id, id)).returning({ id: assignments.id });
    if (!result.length) return NextResponse.json({ error: "Tugas tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) { console.error("DELETE assignment:", error); return NextResponse.json({ error: "Tugas gagal dihapus." }, { status: 500 }); }
}
