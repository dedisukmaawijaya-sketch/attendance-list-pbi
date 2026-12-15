import { NextResponse } from "next/server";
import { db } from "@/db";
import { courses, meetings } from "@/db/schema";
import { createMeetings } from "@/lib/data";
import { getCourse, getCourses } from "@/lib/course-service";
import { validateCourse } from "@/lib/validation";

export async function GET() {
  try {
    return NextResponse.json({ courses: await getCourses() });
  } catch (error) {
    console.error("GET courses:", error);
    return NextResponse.json({ error: "Data mata kuliah belum dapat dimuat." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const input = validateCourse(await request.json());
    if (!input) return NextResponse.json({ error: "Periksa kembali data mata kuliah. Nama, kode, dosen, jadwal, dan tanggal mulai wajib diisi dengan benar." }, { status: 400 });
    const id = crypto.randomUUID();
    await db.transaction(async (tx) => {
      await tx.insert(courses).values({ ...input, id });
      await tx.insert(meetings).values(createMeetings({ ...input, id }));
    });
    return NextResponse.json({ course: await getCourse(id) }, { status: 201 });
  } catch (error) {
    console.error("POST courses:", error);
    return NextResponse.json({ error: "Mata kuliah gagal disimpan. Silakan coba lagi." }, { status: 500 });
  }
}
