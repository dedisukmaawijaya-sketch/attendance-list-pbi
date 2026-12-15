"use client";

import { useState } from "react";
import { CalendarDays, Check, CheckCheck, ChevronDown, ChevronLeft, ChevronRight, Download, Info, LoaderCircle, Search, Users, X } from "lucide-react";
import type { AttendanceRecord, AttendanceStatus, Course, Student } from "@/lib/types";
import { ATTENDANCE_LABELS, formatDate, initials } from "@/lib/types";
import { api, downloadCsv } from "@/lib/client";
import { CourseIcon, EmptyState } from "./ui";

interface Props {
  course: Course;
  students: Student[];
  records: AttendanceRecord[];
  onChange: (records: AttendanceRecord[]) => void;
  onToast: (message: string) => void;
}

export function AttendancePanel({ course, students, records, onChange, onToast }: Props) {
  const [meetingNumber, setMeetingNumber] = useState(course.meetings.find((m) => m.status === "ongoing")?.number ?? 1);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const meeting = course.meetings.find((m) => m.number === meetingNumber) ?? course.meetings[0];
  const meetingIds = new Set(course.meetings.map((m) => m.id));
  const courseRecords = records.filter((record) => meetingIds.has(record.meetingId));
  const statusFor = (studentId: number) => courseRecords.find((record) => record.meetingId === meeting?.id && record.studentId === studentId)?.status ?? "unmarked";
  const counts = Object.keys(ATTENDANCE_LABELS).reduce((result, status) => ({ ...result, [status]: students.filter((student) => statusFor(student.id) === status).length }), {} as Record<AttendanceStatus, number>);
  const filtered = students.filter((student) => student.name.toLowerCase().includes(search.toLowerCase()) && (filter === "all" || statusFor(student.id) === filter));
  const pageCount = Math.max(1, Math.ceil(filtered.length / 10));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * 10, currentPage * 10);

  async function save(entries: { studentId: number; status: AttendanceStatus }[]) {
    if (!meeting || busy) return;
    setBusy(true); setError("");
    try {
      const result = await api<{ attendance: AttendanceRecord[] }>("/api/attendance", { method: "PUT", body: JSON.stringify({ meetingId: meeting.id, entries }) });
      onChange(result.attendance);
      onToast(entries.length === 1 ? "Kehadiran mahasiswa berhasil disimpan." : `${entries.length} mahasiswa ditandai hadir.`);
    } catch (e) { setError(e instanceof Error ? e.message : "Kehadiran gagal disimpan."); }
    finally { setBusy(false); }
  }

  function exportAttendance() {
    const rows = [["No", "Nama Mahasiswa", ...course.meetings.map((m) => `P${m.number} — ${m.date}`), "Total Hadir", "Persentase Hadir"], ...students.map((student, index) => {
      const present = courseRecords.filter((record) => record.studentId === student.id && record.status === "present").length;
      return [index + 1, student.name, ...course.meetings.map((m) => ATTENDANCE_LABELS[courseRecords.find((record) => record.meetingId === m.id && record.studentId === student.id)?.status ?? "unmarked"]), present, `${Math.round(present / 16 * 100)}%`];
    })];
    downloadCsv(rows, `Kehadiran-${course.code}-16-pertemuan.csv`);
    onToast("Daftar kehadiran 31 mahasiswa dan 16 pertemuan berhasil diekspor.");
  }

  if (!meeting) return <EmptyState icon={<CalendarDays size={25} />} title="Belum ada pertemuan" description="Tambahkan mata kuliah untuk menyiapkan 16 pertemuan." />;

  return <section className="panel attendance-panel">
    <header className="selected-course-header"><div className="selected-course-title"><CourseIcon course={course} size={24} /><div><h2>{course.name}<span className="course-code">{course.code}</span></h2><p><Users size={12} />{students.length} mahasiswa<span>•</span>16 pertemuan<span>•</span>{course.day}, {course.startTime} – {course.endTime}</p></div></div><button className="button button-secondary" onClick={exportAttendance}><Download size={15} />Ekspor Kehadiran</button></header>
    <div className="attendance-meetings"><div className="attendance-meeting-heading"><span><CalendarDays size={15} />Pilih pertemuan</span><small>Daftar kehadiran terpisah untuk setiap pertemuan</small></div><div className="meeting-picker">{course.meetings.map((item) => <button key={item.id} className={meetingNumber === item.number ? "active" : ""} onClick={() => { setMeetingNumber(item.number); setPage(1); }} aria-label={`Pilih pertemuan ${item.number}`} aria-pressed={meetingNumber === item.number} title={`${item.title} — ${formatDate(item.date)}`}><strong>{String(item.number).padStart(2, "0")}</strong><span>{item.number === 8 ? "UTS" : item.number === 16 ? "UAS" : formatDate(item.date, { day: "2-digit", month: "short" })}</span>{courseRecords.some((record) => record.meetingId === item.id && record.status !== "unmarked") && <i />}</button>)}</div></div>
    <div className="attendance-context"><div><span className="eyebrow">PERTEMUAN {String(meeting.number).padStart(2, "0")}</span><h3>{meeting.title}</h3><p><CalendarDays size={12} />{formatDate(meeting.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p></div><div className="attendance-summary"><span className="attendance-summary-present"><strong>{counts.present}</strong>Hadir</span><span className="attendance-summary-excused"><strong>{counts.excused}</strong>Izin</span><span className="attendance-summary-sick"><strong>{counts.sick}</strong>Sakit</span><span className="attendance-summary-absent"><strong>{counts.absent}</strong>Alfa</span><span><strong>{counts.unmarked}</strong>Belum diisi</span></div></div>
    <div className="attendance-toolbar"><div className="search-field"><Search size={16} /><input aria-label="Cari mahasiswa" placeholder="Cari nama mahasiswa..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />{search && <button aria-label="Reset pencarian mahasiswa" onClick={() => setSearch("")}><X size={13} /></button>}</div><div className="attendance-toolbar-actions"><div className="day-select"><select aria-label="Filter status kehadiran" value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }}><option value="all">Semua status</option>{Object.entries(ATTENDANCE_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select><ChevronDown size={13} /></div><button className="button button-secondary mark-all" disabled={busy || counts.unmarked === 0} onClick={() => void save(students.filter((student) => statusFor(student.id) === "unmarked").map((student) => ({ studentId: student.id, status: "present" })))}>{busy ? <LoaderCircle size={15} className="spin" /> : <CheckCheck size={15} />}Isi semua hadir</button></div></div>
    {error && <p className="form-error attendance-error" role="alert">{error}</p>}
    <div className="attendance-table-scroll"><table className="attendance-table"><thead><tr><th>No.</th><th>Nama mahasiswa</th><th>Status kehadiran</th><th>Total hadir</th><th>Progres kehadiran</th></tr></thead><tbody>{visible.map((student) => {
      const status = statusFor(student.id);
      const present = courseRecords.filter((record) => record.studentId === student.id && record.status === "present").length;
      return <tr key={student.id}><td><span className="student-number">{String(student.id).padStart(2, "0")}</span></td><td><div className="student-name"><span className={`student-avatar student-avatar-${student.id % 5}`}>{initials(student.name)}</span><strong>{student.name}</strong></div></td><td><div className={`attendance-status attendance-${status}`}><i /><select aria-label={`Kehadiran ${student.name}`} disabled={busy} value={status} onChange={(e) => void save([{ studentId: student.id, status: e.target.value as AttendanceStatus }])}>{Object.entries(ATTENDANCE_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select><ChevronDown size={12} /></div></td><td><span className="attendance-total"><strong>{present}</strong> / 16</span></td><td><div className="student-progress"><div className="progress-track"><i style={{ width: `${present / 16 * 100}%` }} /></div><span>{Math.round(present / 16 * 100)}%</span></div></td></tr>;
    })}</tbody></table></div>
    {!visible.length && <EmptyState icon={<Users size={25} />} title="Mahasiswa tidak ditemukan" description="Coba nama lain atau ubah filter status kehadiran." />}
    <footer className="attendance-footer"><span>Menampilkan {filtered.length ? (currentPage - 1) * 10 + 1 : 0}–{Math.min(currentPage * 10, filtered.length)} dari {filtered.length} mahasiswa</span><div><button className="icon-button" disabled={currentPage === 1} aria-label="Halaman mahasiswa sebelumnya" onClick={() => setPage(currentPage - 1)}><ChevronLeft size={16} /></button>{Array.from({ length: pageCount }, (_, i) => i + 1).map((number) => <button key={number} className={number === currentPage ? "active" : ""} aria-label={`Halaman mahasiswa ${number}`} onClick={() => setPage(number)}>{number}</button>)}<button className="icon-button" disabled={currentPage === pageCount} aria-label="Halaman mahasiswa berikutnya" onClick={() => setPage(currentPage + 1)}><ChevronRight size={16} /></button></div></footer>
    <div className="attendance-note"><Info size={14} /><span>Status disimpan otomatis. Kehadiran di mata kuliah dan pertemuan lain tidak akan berubah.</span><span><Check size={13} />31 mahasiswa terdaftar</span></div>
  </section>;
}
