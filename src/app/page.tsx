import { Dashboard } from "@/components/dashboard";
import { getCourses, getNotes } from "@/lib/course-service";
import { getAssignments, getAttendance, getStudents } from "@/lib/academic-service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const courses = await getCourses();
  const [notes, students, attendance, assignments] = await Promise.all([getNotes(), getStudents(), getAttendance(), getAssignments()]);
  return <Dashboard initialCourses={courses} initialNotes={notes} initialStudents={students} initialAttendance={attendance} initialAssignments={assignments} />;
}
