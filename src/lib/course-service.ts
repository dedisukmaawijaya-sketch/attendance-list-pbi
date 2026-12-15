import { db } from "@/db";
import { courses, meetings, notes, workspace } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { createMeetings, seedCourses } from "./data";
import type { Course, CourseColor, MeetingStatus, Note } from "./types";

let seeded = false;

export async function seedDatabase() {
  if (seeded) return;
  const existing = await db.select().from(workspace).where(eq(workspace.key, "seeded")).limit(1);
  if (existing.length === 0) {
    await db.transaction(async (tx) => {
      const marker = await tx.insert(workspace).values({ key: "seeded", value: "true" }).onConflictDoNothing().returning();
      if (marker.length) {
        for (const course of seedCourses) {
          const { key, completed, ...input } = course;
          await tx.insert(courses).values(input).onConflictDoNothing();
          await tx.insert(meetings).values(createMeetings(input, key, completed)).onConflictDoNothing();
        }
        await tx.insert(notes).values([
          { title: "Checklist proyek akhir", content: "1. Tentukan topik dan anggota kelompok\n2. Buat wireframe dan desain database\n3. Implementasi fitur utama\n4. Uji aplikasi dan siapkan presentasi", courseId: seedCourses[0].id },
          { title: "Materi yang perlu dipelajari lagi", content: "Review React hooks: useState dan useEffect.\nCoba buat komponen yang mengambil data dari API dan menampilkan loading state.", courseId: seedCourses[0].id },
          { title: "Persiapan UTS Basis Data", content: "Fokus pada normalisasi 1NF–3NF, ERD, dan query JOIN. Kerjakan latihan soal pertemuan 1–7 sebelum ujian.", courseId: seedCourses[1].id },
        ]);
      }
    });
  }
  seeded = true;
}

export async function getCourses(): Promise<Course[]> {
  await seedDatabase();
  const [allCourses, allMeetings] = await Promise.all([
    db.select().from(courses).orderBy(asc(courses.createdAt), asc(courses.code)),
    db.select().from(meetings).orderBy(asc(meetings.number)),
  ]);
  return allCourses.map((course) => ({
    ...course,
    color: course.color as CourseColor,
    meetings: allMeetings.filter((meeting) => meeting.courseId === course.id).map((meeting) => ({ ...meeting, status: meeting.status as MeetingStatus })),
  }));
}

export async function getNotes(): Promise<Note[]> {
  const result = await db.select().from(notes).orderBy(asc(notes.createdAt));
  return result.map((note) => ({ ...note, createdAt: note.createdAt.toISOString() }));
}

export async function getCourse(id: string): Promise<Course | undefined> {
  const [course] = await db.select().from(courses).where(eq(courses.id, id));
  if (!course) return undefined;
  const result = await db.select().from(meetings).where(eq(meetings.courseId, id)).orderBy(asc(meetings.number));
  return { ...course, color: course.color as CourseColor, meetings: result.map((meeting) => ({ ...meeting, status: meeting.status as MeetingStatus })) };
}
