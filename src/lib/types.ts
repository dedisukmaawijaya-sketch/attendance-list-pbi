export type CourseColor = "blue" | "purple" | "orange" | "teal" | "pink" | "indigo";
export type MeetingStatus = "completed" | "ongoing" | "upcoming";
export type View = "courses" | "overview" | "schedule" | "notes" | "attendance" | "assignments";
export type AttendanceStatus = "unmarked" | "present" | "excused" | "sick" | "absent";
export type AssignmentStatus = "pending" | "in_progress" | "done";
export type AssignmentPriority = "high" | "medium" | "low";

export interface Student { id: number; name: string }
export interface AttendanceRecord { meetingId: string; studentId: number; status: AttendanceStatus }
export interface AssignmentInput { courseId: string; title: string; description: string; dueDate: string; priority: AssignmentPriority; status: AssignmentStatus }
export interface Assignment extends AssignmentInput { id: string; createdAt: string }

export const ATTENDANCE_LABELS: Record<AttendanceStatus, string> = { unmarked: "Belum diisi", present: "Hadir", excused: "Izin", sick: "Sakit", absent: "Alfa" };
export const ASSIGNMENT_LABELS: Record<AssignmentStatus, string> = { pending: "Belum dikerjakan", in_progress: "Dikerjakan", done: "Selesai" };
export const PRIORITY_LABELS: Record<AssignmentPriority, string> = { high: "Prioritas tinggi", medium: "Prioritas sedang", low: "Prioritas rendah" };

export interface Meeting {
  id: string;
  courseId: string;
  number: number;
  title: string;
  date: string;
  status: MeetingStatus;
  notes: string;
}

export interface Course {
  id: string;
  name: string;
  code: string;
  credits: number;
  lecturer: string;
  day: string;
  startTime: string;
  endTime: string;
  room: string;
  color: CourseColor;
  startDate: string;
  meetings: Meeting[];
}

export interface CourseInput {
  name: string;
  code: string;
  credits: number;
  lecturer: string;
  day: string;
  startTime: string;
  endTime: string;
  room: string;
  color: CourseColor;
  startDate: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  courseId: string | null;
  createdAt: string;
}

export const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
export const COLORS: CourseColor[] = ["blue", "purple", "orange", "teal", "pink", "indigo"];
export const STATUS_LABELS: Record<MeetingStatus, string> = {
  completed: "Selesai",
  ongoing: "Berlangsung",
  upcoming: "Akan datang",
};

export function formatDate(date: string, options?: Intl.DateTimeFormatOptions) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("id-ID", options ?? { day: "2-digit", month: "short", year: "numeric" });
}

export function courseProgress(course: Course) {
  return Math.round((course.meetings.filter((m) => m.status === "completed").length / 16) * 100);
}

export function dateForDay(date: string, day: string) {
  const value = new Date(`${date}T12:00:00Z`);
  const target = DAYS.indexOf(day);
  const current = (value.getUTCDay() + 6) % 7;
  value.setUTCDate(value.getUTCDate() + (target - current + 7) % 7);
  return value.toISOString().slice(0, 10);
}

export function dayForDate(date: string) {
  return DAYS[(new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7];
}

export function initials(name: string) {
  return name.replace(/^(Dr\.|Prof\.|Ir\.)\s*/i, "").split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}
