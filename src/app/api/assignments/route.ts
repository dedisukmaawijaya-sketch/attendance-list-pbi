import { NextResponse } from "next/server";
import { db } from "@/db";
import { assignments, courses } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getAssignments } from "@/lib/academic-service";
import { validateAssignment } from "@/lib/assignment-validation";

export async function GET() {
  try { return NextResponse.json({ assignments: await getAssignments() }); }
  catch (error) { console.error("GET assignments:", error); return NextResponse.json({ error: "Tugas belum dapat dimuat." }, { status: 500 }); }
}

export async function POST(request: Request) {
  try {
    const input = validateAssignment(await request.json());
    if (!input) return NextResponse.json({ error: "Judul, mata kuliah, tenggat, prioritas, dan status wajib diisi dengan benar." }, { status: 400 });
    const [course] = await db.select({ id: courses.id }).from(courses).where(eq(courses.id, input.courseId));
    if (!course) return NextResponse.json({ error: "Mata kuliah tidak ditemukan." }, { status: 404 });
    const [assignment] = await db.insert(assignments).values(input).returning();
    return NextResponse.json({ assignment: { ...assignment, createdAt: assignment.createdAt.toISOString() } }, { status: 201 });
  } catch (error) { console.error("POST assignment:", error); return NextResponse.json({ error: "Tugas gagal disimpan." }, { status: 500 }); }
}
