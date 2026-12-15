import { db } from "@/db";
import { assignments, attendance, courses, meetings, students, workspace } from "@/db/schema";
import { asc, eq, inArray } from "drizzle-orm";
import { STUDENTS } from "./students";
import { seedCourses } from "./data";
import type { Assignment, AssignmentPriority, AssignmentStatus, AttendanceRecord, AttendanceStatus, Student } from "./types";

export async function getStudents(): Promise<Student[]> {
  const marker = await db.select().from(workspace).where(eq(workspace.key, "roster-v1")).limit(1);
  if (!marker.length) {
    await db.transaction(async (tx) => {
      const inserted = await tx.insert(workspace).values({ key: "roster-v1", value: "31" }).onConflictDoNothing().returning();
      if (inserted.length) await tx.insert(students).values(STUDENTS).onConflictDoNothing();
    });
  }
  return db.select().from(students).orderBy(asc(students.id));
}

export async function getAttendance(courseId?: string): Promise<AttendanceRecord[]> {
  if (courseId) {
    const courseMeetings = await db.select({ id: meetings.id }).from(meetings).where(eq(meetings.courseId, courseId));
    if (!courseMeetings.length) return [];
    const rows = await db.select().from(attendance).where(inArray(attendance.meetingId, courseMeetings.map((m) => m.id)));
    return rows.map((row) => ({ meetingId: row.meetingId, studentId: row.studentId, status: row.status as AttendanceStatus }));
  }
  const rows = await db.select().from(attendance);
  return rows.map((row) => ({ meetingId: row.meetingId, studentId: row.studentId, status: row.status as AttendanceStatus }));
}

function dueDate(days: number) {
  const date = new Date(); date.setUTCDate(date.getUTCDate() + days); return date.toISOString().slice(0, 10);
}

export async function getAssignments(): Promise<Assignment[]> {
  const marker = await db.select().from(workspace).where(eq(workspace.key, "assignments-v1")).limit(1);
  if (!marker.length) {
    await db.transaction(async (tx) => {
      const inserted = await tx.insert(workspace).values({ key: "assignments-v1", value: "true" }).onConflictDoNothing().returning();
      if (inserted.length) {
        const available = await tx.select({ id: courses.id }).from(courses);
        const ids = new Set(available.map((course) => course.id));
        const tasks = [
          { courseId: seedCourses[0].id, title: "Membangun halaman profil responsif", description: "Buat halaman profil mahasiswa menggunakan HTML, CSS, dan JavaScript. Pastikan tampilan responsif di desktop dan mobile. Kumpulkan tautan repository dan screenshot hasil.", dueDate: dueDate(2), priority: "high", status: "pending" },
          { courseId: seedCourses[1].id, title: "Normalisasi database perpustakaan", description: "Susun ERD dan lakukan normalisasi tabel sampai 3NF. Sertakan relasi, primary key, foreign key, serta contoh query SQL.", dueDate: dueDate(4), priority: "high", status: "in_progress" },
          { courseId: seedCourses[2].id, title: "Wireframe aplikasi mahasiswa", description: "Buat wireframe untuk fitur dashboard, jadwal, dan kehadiran. Jelaskan alur pengguna dan prinsip usability yang digunakan.", dueDate: dueDate(6), priority: "medium", status: "pending" },
          { courseId: seedCourses[3].id, title: "Latihan subnetting & konfigurasi VLAN", description: "Hitung subnet untuk 4 departemen dan buat topologi jaringan. Lampirkan tabel IP, konfigurasi VLAN, dan hasil pengujian koneksi.", dueDate: dueDate(8), priority: "medium", status: "pending" },
          { courseId: seedCourses[4].id, title: "Dokumen analisis kebutuhan perangkat lunak", description: "Tuliskan kebutuhan fungsional dan nonfungsional untuk aplikasi kelas. Buat use case diagram dan daftar prioritas fitur.", dueDate: dueDate(10), priority: "high", status: "in_progress" },
          { courseId: seedCourses[5].id, title: "Implementasi algoritma pencarian A*", description: "Implementasikan A* untuk mencari rute terpendek pada grid. Bandingkan hasilnya dengan BFS dan jelaskan fungsi heuristik.", dueDate: dueDate(12), priority: "low", status: "pending" },
          { courseId: seedCourses[0].id, title: "Rangkuman JavaScript ES6+", description: "Buat rangkuman arrow function, destructuring, spread operator, promise, dan async/await beserta contoh kode masing-masing.", dueDate: dueDate(-2), priority: "low", status: "done" },
          { courseId: seedCourses[1].id, title: "Query SQL dasar", description: "Kerjakan latihan SELECT, WHERE, ORDER BY, JOIN, dan GROUP BY menggunakan database latihan kelas.", dueDate: dueDate(-1), priority: "medium", status: "done" },
        ].filter((task) => ids.has(task.courseId));
        if (tasks.length) await tx.insert(assignments).values(tasks);
      }
    });
  }
  const rows = await db.select().from(assignments).orderBy(asc(assignments.dueDate), asc(assignments.createdAt));
  return rows.map((row) => ({ ...row, priority: row.priority as AssignmentPriority, status: row.status as AssignmentStatus, createdAt: row.createdAt.toISOString() }));
}
