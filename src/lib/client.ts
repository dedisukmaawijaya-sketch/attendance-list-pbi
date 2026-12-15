import type { Assignment, Course } from "./types";
import { ASSIGNMENT_LABELS, PRIORITY_LABELS, STATUS_LABELS } from "./types";

export async function api<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...options, headers: { "Content-Type": "application/json", ...options?.headers } });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? "Terjadi kesalahan. Silakan coba lagi.");
  return data as T;
}

export function downloadCsv(rows: (string | number)[][], filename: string) {
  const escape = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
  const blob = new Blob(["\uFEFF" + rows.map((row) => row.map(escape).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportAssignments(assignments: Assignment[], courses: Course[]) {
  downloadCsv([["Mata Kuliah", "Kode", "Judul Tugas", "Deskripsi", "Tenggat", "Prioritas", "Status"], ...assignments.map((task) => {
    const course = courses.find((item) => item.id === task.courseId);
    return [course?.name ?? "", course?.code ?? "", task.title, task.description, task.dueDate, PRIORITY_LABELS[task.priority], ASSIGNMENT_LABELS[task.status]];
  })], "kuliah-tugas-semester.csv");
}

export function exportCourses(courses: Course[], filename = "kuliah-pertemuan-semester.csv") {
  const escape = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
  const rows = [["Mata Kuliah", "Kode", "SKS", "Dosen", "Pertemuan", "Topik", "Tanggal", "Status", "Catatan"], ...courses.flatMap((course) => course.meetings.map((meeting) => [course.name, course.code, course.credits, course.lecturer, meeting.number, meeting.title, meeting.date, STATUS_LABELS[meeting.status], meeting.notes]))];
  const blob = new Blob(["\uFEFF" + rows.map((row) => row.map(escape).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
