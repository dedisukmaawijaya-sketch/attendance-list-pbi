import type { Course, CourseInput, Meeting, MeetingStatus } from "./types";

const topics: Record<string, string[]> = {
  web: ["Pengantar Pemrograman Web", "HTML & Struktur Halaman", "CSS & Layout Responsif", "JavaScript Dasar", "DOM & Event Handling", "JavaScript Modern (ES6+)", "Pengenalan React", "Ujian Tengah Semester", "Komponen & Props", "State & Lifecycle", "Routing & Navigasi", "Integrasi REST API", "Autentikasi Pengguna", "Testing Aplikasi Web", "Presentasi Proyek Akhir", "Ujian Akhir Semester"],
  database: ["Pengantar Basis Data", "Model Data Relasional", "Entity Relationship Diagram", "Normalisasi Database", "SQL: Query Dasar", "Join & Subquery", "Fungsi Agregasi", "Ujian Tengah Semester", "Index & Optimasi Query", "Transaksi & ACID", "Stored Procedure", "Keamanan Database", "NoSQL & MongoDB", "Desain Database Aplikasi", "Proyek Basis Data", "Ujian Akhir Semester"],
  hci: ["Pengantar Interaksi Manusia & Komputer", "Prinsip Desain Interaksi", "User Research", "Persona & User Journey", "Wireframe & Prototipe", "Prinsip Visual Design", "Usability Testing", "Ujian Tengah Semester", "Aksesibilitas Digital", "Design System", "Interaksi Mobile", "Evaluasi Heuristik", "Prototipe Interaktif", "Studi Kasus UX", "Presentasi Desain", "Ujian Akhir Semester"],
  network: ["Konsep Jaringan Komputer", "Model OSI & TCP/IP", "Media Transmisi", "IP Address & Subnetting", "Routing Dasar", "Switching & VLAN", "Protokol Jaringan", "Ujian Tengah Semester", "Keamanan Jaringan", "Wireless Networking", "Network Address Translation", "Administrasi Server", "Monitoring Jaringan", "Troubleshooting", "Proyek Jaringan", "Ujian Akhir Semester"],
  software: ["Pengantar Rekayasa Perangkat Lunak", "Software Development Lifecycle", "Analisis Kebutuhan", "UML & Pemodelan", "Desain Arsitektur", "Agile & Scrum", "Manajemen Proyek", "Ujian Tengah Semester", "Version Control & Git", "Implementasi Perangkat Lunak", "Software Testing", "Continuous Integration", "Deployment & DevOps", "Dokumentasi Perangkat Lunak", "Presentasi Proyek", "Ujian Akhir Semester"],
  ai: ["Pengantar Kecerdasan Buatan", "Intelligent Agents", "Algoritma Pencarian", "Heuristic Search", "Representasi Pengetahuan", "Logika & Inferensi", "Machine Learning Dasar", "Ujian Tengah Semester", "Supervised Learning", "Unsupervised Learning", "Neural Networks", "Deep Learning", "Natural Language Processing", "Computer Vision", "Proyek Kecerdasan Buatan", "Ujian Akhir Semester"],
};

export const seedCourses: (CourseInput & { id: string; key: string; completed: number })[] = [
  { id: "10000000-0000-4000-8000-000000000001", key: "web", name: "Pemrograman Web", code: "IF2401", credits: 3, lecturer: "Dr. Andi Prasetyo, M.Kom.", day: "Senin", startTime: "08:00", endTime: "10:30", room: "Lab. Komputer 1", color: "blue", startDate: "2026-02-02", completed: 6 },
  { id: "10000000-0000-4000-8000-000000000002", key: "database", name: "Basis Data", code: "IF2402", credits: 3, lecturer: "Dr. Siti Nurhaliza, M.Kom.", day: "Selasa", startTime: "10:00", endTime: "12:30", room: "Lab. Komputer 2", color: "purple", startDate: "2026-02-03", completed: 5 },
  { id: "10000000-0000-4000-8000-000000000003", key: "hci", name: "Interaksi Manusia & Komputer", code: "IF2403", credits: 3, lecturer: "Rina Wulandari, M.T.", day: "Rabu", startTime: "08:00", endTime: "10:30", room: "Ruang B-204", color: "orange", startDate: "2026-02-04", completed: 4 },
  { id: "10000000-0000-4000-8000-000000000004", key: "network", name: "Jaringan Komputer", code: "IF2404", credits: 3, lecturer: "Budi Santoso, M.Kom.", day: "Kamis", startTime: "13:00", endTime: "15:30", room: "Lab. Jaringan", color: "teal", startDate: "2026-02-05", completed: 4 },
  { id: "10000000-0000-4000-8000-000000000005", key: "software", name: "Rekayasa Perangkat Lunak", code: "IF2405", credits: 3, lecturer: "Dr. Dimas Putra, M.T.", day: "Jumat", startTime: "09:00", endTime: "11:30", room: "Ruang A-301", color: "pink", startDate: "2026-02-06", completed: 3 },
  { id: "10000000-0000-4000-8000-000000000006", key: "ai", name: "Kecerdasan Buatan", code: "IF2406", credits: 3, lecturer: "Dr. Maya Sari, M.Kom.", day: "Kamis", startTime: "08:00", endTime: "10:30", room: "Lab. Komputer 3", color: "indigo", startDate: "2026-02-05", completed: 2 },
];

export function createMeetings(course: CourseInput & { id: string }, key?: string, completed = 0): Meeting[] {
  return Array.from({ length: 16 }, (_, index) => {
    const date = new Date(`${course.startDate}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() + index * 7);
    const number = index + 1;
    const status: MeetingStatus = number <= completed ? "completed" : number === completed + 1 && completed >= 4 ? "ongoing" : "upcoming";
    return {
      id: key ? `20000000-0000-4000-8000-${String(seedCourses.findIndex((c) => c.key === key) + 1).padStart(4, "0")}${String(number).padStart(8, "0")}` : crypto.randomUUID(),
      courseId: course.id,
      number,
      title: key && topics[key] ? topics[key][index] : number === 8 ? "Ujian Tengah Semester" : number === 16 ? "Ujian Akhir Semester" : number === 1 ? `Pengantar ${course.name}` : number === 15 ? "Presentasi Proyek Akhir" : `Materi Pertemuan ${number}`,
      date: date.toISOString().slice(0, 10),
      status,
      notes: key === "web" && number === 6 ? "Materi: arrow function, destructuring, spread operator, dan async/await.\nTugas: buat fungsi untuk mengambil data dari API publik." : "",
    };
  });
}

export function initialCourses(): Course[] {
  return seedCourses.map((course) => ({ ...course, meetings: createMeetings(course, course.key, course.completed) }));
}
