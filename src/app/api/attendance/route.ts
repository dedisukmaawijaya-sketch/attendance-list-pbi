import { NextResponse } from "next/server";
import { db } from "@/db";
import { attendance, meetings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getAttendance, getStudents } from "@/lib/academic-service";
import { validId } from "@/lib/validation";
import { ATTENDANCE_LABELS, type AttendanceStatus } from "@/lib/types";

export async function GET(request: Request) {
  try {
    const courseId = new URL(request.url).searchParams.get("courseId") ?? undefined;
    if (courseId && !validId(courseId)) return NextResponse.json({ error: "ID mata kuliah tidak valid." }, { status: 400 });
    return NextResponse.json({ attendance: await getAttendance(courseId) });
  } catch (error) {
    console.error("GET attendance:", error);
    return NextResponse.json({ error: "Data kehadiran belum dapat dimuat." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const input = await request.json();
    if (!input.meetingId || !validId(input.meetingId) || !Array.isArray(input.entries) || !input.entries.length || input.entries.length > 31) return NextResponse.json({ error: "Pilih pertemuan dan minimal satu mahasiswa." }, { status: 400 });
    const [meeting] = await db.select({ id: meetings.id }).from(meetings).where(eq(meetings.id, input.meetingId));
    if (!meeting) return NextResponse.json({ error: "Pertemuan tidak ditemukan." }, { status: 404 });
    const roster = await getStudents();
    const entries = input.entries as { studentId: number; status: AttendanceStatus }[];
    const ids = new Set<number>();
    for (const entry of entries) {
      if (!roster.some((student) => student.id === entry.studentId) || !Object.hasOwn(ATTENDANCE_LABELS, entry.status) || ids.has(entry.studentId)) return NextResponse.json({ error: "Data mahasiswa atau status kehadiran tidak valid." }, { status: 400 });
      ids.add(entry.studentId);
    }
    await db.transaction(async (tx) => {
      for (const entry of entries) {
        await tx.insert(attendance).values({ meetingId: input.meetingId, studentId: entry.studentId, status: entry.status }).onConflictDoUpdate({ target: [attendance.meetingId, attendance.studentId], set: { status: entry.status } });
      }
    });
    return NextResponse.json({ attendance: entries.map((entry) => ({ meetingId: input.meetingId, ...entry })) });
  } catch (error) {
    console.error("PUT attendance:", error);
    return NextResponse.json({ error: "Kehadiran gagal disimpan. Silakan coba lagi." }, { status: 500 });
  }
}
