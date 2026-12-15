"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowDownToLine, Bell, BookOpen, CalendarDays, Check, CheckCheck, ChevronDown, ChevronRight, Download, FileText, GraduationCap, Info, LayoutGrid, List, LoaderCircle, Menu, Plus, Search, Settings2, SlidersHorizontal, Sparkles, Trash2, Users, X } from "lucide-react";
import type { Assignment, AssignmentInput, AssignmentStatus, AttendanceRecord, Course, CourseInput, Meeting, Note, Student, View } from "@/lib/types";
import { DAYS, STATUS_LABELS, courseProgress, formatDate } from "@/lib/types";
import { api, exportAssignments, exportCourses } from "@/lib/client";
import { Sidebar } from "./sidebar";
import { Stats } from "./stats";
import { CourseCard } from "./course-card";
import { MeetingGrid } from "./meeting-grid";
import { CourseModal } from "./course-modal";
import { MeetingModal } from "./meeting-modal";
import { Notes, Overview, Schedule } from "./secondary-views";
import { Avatar, CourseIcon, EmptyState, Modal, StatusPill } from "./ui";
import { AttendancePanel } from "./attendance-panel";
import { CoursePicker } from "./course-picker";
import { AssignmentsView } from "./assignments-view";
import { AssignmentModal } from "./assignment-modal";

const VIEW_LABELS: Record<View, string> = { courses: "Mata Kuliah", overview: "Ringkasan", schedule: "Jadwal Kuliah", notes: "Catatan", attendance: "Daftar Kehadiran", assignments: "Tugas Kuliah" };
const VIEW_DESCRIPTIONS: Record<View, string> = { courses: "Semua mata kuliahmu, 16 pertemuan terarah di setiap semester.", overview: "Lihat perjalanan belajarmu dan rayakan setiap progres kecil.", schedule: "Atur waktu belajarmu. Jangan lewatkan satu pertemuan pun.", notes: "Simpan ide, rangkuman, dan hal penting dari perkuliahanmu.", attendance: "31 mahasiswa, 16 pertemuan. Pantau kehadiran setiap mata kuliah secara terpisah.", assignments: "Semua tugas perkuliahan dalam satu tempat. Atur prioritas dan jangan lewatkan tenggat." };

interface Props { initialCourses: Course[]; initialNotes: Note[]; initialStudents: Student[]; initialAttendance: AttendanceRecord[]; initialAssignments: Assignment[] }

export function Dashboard({ initialCourses, initialNotes, initialStudents, initialAttendance, initialAssignments }: Props) {
  const [courses, setCourses] = useState(initialCourses);
  const [notes, setNotes] = useState(initialNotes);
  const [assignments, setAssignments] = useState(initialAssignments);
  const [attendance, setAttendance] = useState(initialAttendance);
  const [view, setView] = useState<View>("attendance");
  const [selectedId, setSelectedId] = useState(initialCourses[0]?.id ?? "");
  const [search, setSearch] = useState("");
  const [day, setDay] = useState("all");
  const [showAll, setShowAll] = useState(false);
  const [grid, setGrid] = useState(true);
  const [status, setStatus] = useState("all");
  const [tab, setTab] = useState("meetings");
  const [courseModal, setCourseModal] = useState<Course | "new" | null>(null);
  const [meetingSelection, setMeetingSelection] = useState<{ courseId: string; meetingId: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [assignmentModal, setAssignmentModal] = useState<Assignment | "new" | null>(null);
  const [deleteAssignment, setDeleteAssignment] = useState<Assignment | null>(null);
  const [noteModal, setNoteModal] = useState(false);
  const [settings, setSettings] = useState(false);
  const [help, setHelp] = useState(false);
  const [rps, setRps] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [notificationsRead, setNotificationsRead] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [name, setName] = useState("Acha Febriasa Semara");
  const [studentId, setStudentId] = useState("01");
  const [toast, setToast] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const hydrated = useRef(false);
  const selected = courses.find((c) => c.id === selectedId) ?? courses[0];
  const total = courses.length * 16;
  const completed = courses.reduce((sum, c) => sum + c.meetings.filter((m) => m.status === "completed").length, 0);
  const filtered = courses.filter((course) => `${course.name} ${course.code} ${course.lecturer}`.toLowerCase().includes(search.toLowerCase()) && (day === "all" || course.day === day));
  const visibleCourses = showAll || search || day !== "all" ? filtered : filtered.slice(0, 3);
  const selectedMeeting = meetingSelection ? courses.find((c) => c.id === meetingSelection.courseId)?.meetings.find((m) => m.id === meetingSelection.meetingId) : undefined;
  const meetingCourse = meetingSelection ? courses.find((c) => c.id === meetingSelection.courseId) : undefined;
  const ongoing = courses.flatMap((course) => course.meetings.filter((m) => m.status === "ongoing").map((meeting) => ({ course, meeting })));
  const pendingAssignments = assignments.filter((task) => task.status !== "done").length;

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const stored = localStorage.getItem("kuliah-workspace");
        if (stored) { const data = JSON.parse(stored); if (data.selectedId) setSelectedId(data.selectedId); if (data.name && data.name !== "Aditya Ramadhan") setName(data.name); if (data.studentId && data.studentId !== "2304010123") setStudentId(data.studentId); if (data.view && VIEW_LABELS[data.view as View]) setView(data.view); }
      } catch { /* Private browsing can disable local storage. */ }
      hydrated.current = true;
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => { if (!hydrated.current) return; try { localStorage.setItem("kuliah-workspace", JSON.stringify({ selectedId, name, studentId, view })); } catch { /* Academic data is persisted in PostgreSQL. */ } }, [selectedId, name, studentId, view]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(""), 4200); return () => clearTimeout(timer); }, [toast]);
  const closeCourse = useCallback(() => setCourseModal(null), []);
  const closeMeeting = useCallback(() => setMeetingSelection(null), []);
  const closeAssignment = useCallback(() => setAssignmentModal(null), []);

  async function saveCourse(input: CourseInput, id?: string) {
    const data = await api<{ course: Course }>(id ? `/api/courses/${id}` : "/api/courses", { method: id ? "PATCH" : "POST", body: JSON.stringify(input) });
    setCourses((previous) => id ? previous.map((c) => c.id === id ? data.course : c) : [...previous, data.course]);
    setSelectedId(data.course.id); setStatus("all"); setTab("meetings");
    if (view !== "attendance" && view !== "assignments") setView("courses");
    if (!id) { setShowAll(true); setSearch(""); setDay("all"); }
    setToast(id ? "Perubahan mata kuliah berhasil disimpan." : "Mata kuliah ditambahkan. 16 pertemuan dan daftar 31 mahasiswa siap!");
  }
  async function deleteCourse() {
    if (!deleteTarget) return; setDeleteBusy(true);
    try { await api(`/api/courses/${deleteTarget.id}`, { method: "DELETE" }); setCourses((previous) => previous.filter((c) => c.id !== deleteTarget.id)); setAssignments((previous) => previous.filter((task) => task.courseId !== deleteTarget.id)); setDeleteTarget(null); setToast("Mata kuliah, pertemuan, kehadiran, dan tugasnya berhasil dihapus."); }
    catch (e) { setToast(e instanceof Error ? e.message : "Mata kuliah gagal dihapus."); } finally { setDeleteBusy(false); }
  }
  async function saveMeeting(meeting: Meeting) {
    const data = await api<{ meeting: Meeting }>(`/api/meetings/${meeting.id}`, { method: "PATCH", body: JSON.stringify(meeting) });
    setCourses((previous) => previous.map((c) => c.id === meeting.courseId ? { ...c, meetings: c.meetings.map((m) => m.id === meeting.id ? data.meeting : m) } : c));
    setToast(data.meeting.status === "completed" ? "Pertemuan selesai! Satu langkah lebih dekat ke tujuanmu." : "Perubahan pertemuan berhasil disimpan.");
  }
  async function saveAssignment(input: AssignmentInput, id?: string) {
    const data = await api<{ assignment: Assignment }>(id ? `/api/assignments/${id}` : "/api/assignments", { method: id ? "PATCH" : "POST", body: JSON.stringify(input) });
    setAssignments((previous) => id ? previous.map((task) => task.id === id ? data.assignment : task) : [...previous, data.assignment]);
    setToast(id ? "Tugas berhasil diperbarui." : "Tugas baru berhasil ditambahkan.");
  }
  async function setAssignmentStatus(task: Assignment, status: AssignmentStatus) {
    try { await saveAssignment({ ...task, status }, task.id); } catch (e) { setToast(e instanceof Error ? e.message : "Status tugas gagal disimpan."); }
  }
  async function removeAssignment() {
    if (!deleteAssignment) return; setDeleteBusy(true);
    try { await api(`/api/assignments/${deleteAssignment.id}`, { method: "DELETE" }); setAssignments((previous) => previous.filter((task) => task.id !== deleteAssignment.id)); setDeleteAssignment(null); setToast("Tugas berhasil dihapus."); }
    catch (e) { setToast(e instanceof Error ? e.message : "Tugas gagal dihapus."); } finally { setDeleteBusy(false); }
  }
  function updateAttendance(records: AttendanceRecord[]) {
    setAttendance((previous) => [...previous.filter((record) => !records.some((updated) => updated.meetingId === record.meetingId && updated.studentId === record.studentId)), ...records]);
  }
  function selectCourse(id: string) { setSelectedId(id); setStatus("all"); setTab("meetings"); }
  function openMeeting(course: Course, meeting: Meeting) { setMeetingSelection({ courseId: course.id, meetingId: meeting.id }); }
  function exportAll() { if (view === "assignments") { exportAssignments(assignments, courses); setToast("Daftar tugas kuliah berhasil diekspor."); } else { exportCourses(courses); setToast("Data mata kuliah dan pertemuan berhasil diekspor."); } }

  return <div className="app-shell"><Sidebar view={view} setView={setView} courseCount={courses.length} pendingAssignments={pendingAssignments} completed={completed} total={total} name={name} open={sidebarOpen} onClose={() => setSidebarOpen(false)} onSettings={() => setSettings(true)} onHelp={() => setHelp(true)} />
    <div className="main-shell"><header className="topbar"><div className="breadcrumb"><button className="icon-button mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Buka menu"><Menu size={22} /></button><span>Workspace</span><ChevronRight size={14} /><strong>{VIEW_LABELS[view]}</strong></div><div className="topbar-actions"><div className="semester-selector"><CalendarDays size={16} /><span>Semester Genap 2025/2026</span><span className="semester-dot" /></div><button className="icon-button top-search" aria-label="Cari mata kuliah" onClick={() => { setView("courses"); setTimeout(() => searchRef.current?.focus(), 50); }}><Search size={19} /></button><div className="notification-wrap"><button className="icon-button notification-button" aria-label="Notifikasi" aria-expanded={notifications} onClick={() => { setNotifications(!notifications); setNotificationsRead(true); }}><Bell size={19} />{!notificationsRead && ongoing.length > 0 && <i />}</button>{notifications && <><button className="menu-dismiss" aria-label="Tutup notifikasi" onClick={() => setNotifications(false)} /><div className="notification-popover"><header><h3>Notifikasi</h3><span>{ongoing.length} baru</span></header>{ongoing.map(({ course, meeting }) => <button key={meeting.id} onClick={() => { openMeeting(course, meeting); setNotifications(false); }}><CourseIcon course={course} size={18} /><div><strong>{course.name}</strong><p>Pertemuan {meeting.number}: {meeting.title}</p><small>{course.day}, {course.startTime}</small></div></button>)}{!ongoing.length && <p className="notification-empty">Tidak ada notifikasi baru.</p>}<footer><CheckCheck size={15} />Kamu sudah melihat semua notifikasi.</footer></div></>}</div><span className="topbar-divider" /><button className="topbar-profile" onClick={() => setSettings(true)} aria-label="Pengaturan profil"><Avatar name={name} /><ChevronDown size={14} /></button></div></header>
      <main className="main-content"><div className="page-heading"><div><div className="heading-title"><h1>{VIEW_LABELS[view]}</h1><span className="semester-badge">{view === "attendance" ? "31 Mahasiswa" : "Semester 4"}</span></div><p>{VIEW_DESCRIPTIONS[view]}</p></div><div className="page-actions">{view !== "attendance" && <button className="button button-secondary export-button" onClick={exportAll}><Download size={16} />Ekspor</button>}<button className="button button-primary" onClick={() => setCourseModal("new")}><Plus size={18} />Tambahkan Mata Kuliah</button></div></div>
        {(view === "courses" || view === "overview" || view === "attendance") && <Stats courses={courses} />}
        {view === "attendance" && <><CoursePicker courses={courses} selectedId={selected?.id ?? ""} onSelect={selectCourse} />{selected ? <AttendancePanel key={selected.id} course={selected} students={initialStudents} records={attendance} onChange={updateAttendance} onToast={setToast} /> : <EmptyState icon={<Users size={29} />} title="Mulai daftar kehadiran kelasmu" description="Tambahkan mata kuliah. Kami akan menyiapkan 16 pertemuan untuk 31 mahasiswa secara otomatis." action={<button className="button button-primary" onClick={() => setCourseModal("new")}><Plus size={17} />Tambahkan Mata Kuliah</button>} />}</>}
        {view === "courses" && <>
          <section className="courses-section"><div className="section-heading"><div className="section-title"><h2>Mata kuliah semester ini</h2><span className="count-badge">{courses.length}</span><button className="text-button show-all" onClick={() => setShowAll(!showAll)}>{showAll ? "Tampilkan sedikit" : "Lihat semua"}<ChevronRight size={14} className={showAll ? "rotate-up" : ""} /></button></div><div className="section-actions"><div className="search-field"><Search size={16} /><input ref={searchRef} aria-label="Cari mata kuliah" placeholder="Cari mata kuliah..." value={search} onChange={(e) => setSearch(e.target.value)} />{search && <button aria-label="Hapus pencarian" onClick={() => setSearch("")}><X size={13} /></button>}</div><div className="day-select"><SlidersHorizontal size={14} /><select aria-label="Filter hari kuliah" value={day} onChange={(e) => setDay(e.target.value)}><option value="all">Semua hari</option>{DAYS.map((d) => <option key={d}>{d}</option>)}</select><ChevronDown size={13} /></div><div className="view-toggle"><button className={grid ? "active" : ""} aria-label="Tampilan grid" onClick={() => setGrid(true)}><LayoutGrid size={16} /></button><button className={!grid ? "active" : ""} aria-label="Tampilan daftar" onClick={() => setGrid(false)}><List size={17} /></button></div></div></div>
            {visibleCourses.length ? <div className={`courses-grid ${grid ? "" : "courses-list"}`}>{visibleCourses.map((course) => <CourseCard key={course.id} course={course} selected={selected?.id === course.id} onSelect={() => selectCourse(course.id)} onEdit={() => setCourseModal(course)} onDelete={() => setDeleteTarget(course)} />)}</div> : <EmptyState icon={<BookOpen size={29} />} title={courses.length ? "Mata kuliah tidak ditemukan" : "Mulai semester yang lebih terarah"} description={courses.length ? "Coba kata kunci atau hari kuliah yang berbeda." : "Tambahkan mata kuliah pertamamu. Kami akan menyiapkan 16 pertemuan dan daftar kehadiran otomatis."} action={courses.length ? <button className="button button-secondary" onClick={() => { setSearch(""); setDay("all"); }}>Reset filter</button> : <button className="button button-primary" onClick={() => setCourseModal("new")}><Plus size={17} />Tambahkan Mata Kuliah</button>} />}
          </section>
          {selected && <section className="panel meetings-panel"><header className="selected-course-header"><div className="selected-course-title"><CourseIcon course={selected} size={24} /><div><h2>{selected.name}<span className="course-code">{selected.code}</span></h2><p>{selected.credits} SKS<span>•</span>{selected.lecturer}<span>•</span><span className="selected-room">{selected.room || "Ruangan belum diatur"}</span></p></div></div><div className="selected-course-actions"><div className="course-completion"><span className="progress-ring" style={{ background: `conic-gradient(var(--blue) ${courseProgress(selected)}%, #e9edf5 0)` }}><i>{courseProgress(selected)}<small>%</small></i></span><div><strong>{selected.meetings.filter((m) => m.status === "completed").length} dari 16</strong><span>pertemuan selesai</span></div></div><button className="button button-secondary rps-button" onClick={() => setView("attendance")}><Users size={15} />Kehadiran</button><button className="button button-secondary rps-button" onClick={() => setRps(true)}><FileText size={15} />Lihat RPS</button></div></header>
            <div className="meeting-tabs"><div><button className={tab === "meetings" ? "active" : ""} onClick={() => setTab("meetings")}>Daftar Pertemuan<span>16</span></button><button className={tab === "info" ? "active" : ""} onClick={() => setTab("info")}>Informasi Mata Kuliah</button></div><div className="meeting-legend"><span><i className="legend-green" />Selesai</span><span><i className="legend-blue" />Berlangsung</span><span><i className="legend-gray" />Akan datang</span></div></div>
            {tab === "meetings" ? <div className="meeting-content"><div className="meeting-toolbar"><div><h3>Rencana pertemuan</h3><span>16 pertemuan, termasuk UTS & UAS</span></div><div className="status-filter"><SlidersHorizontal size={13} /><select aria-label="Filter status pertemuan" value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">Semua status</option>{Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><ChevronDown size={12} /></div></div><MeetingGrid meetings={selected.meetings.filter((m) => status === "all" || m.status === status)} onSelect={(meeting) => openMeeting(selected, meeting)} />{!selected.meetings.some((m) => status === "all" || m.status === status) && <EmptyState icon={<CalendarDays size={25} />} title="Belum ada pertemuan dengan status ini" description="Pilih status lain untuk melihat pertemuan mata kuliah." />}<footer className="meeting-footer"><span><Info size={13} />Klik pertemuan untuk melihat detail, menambah catatan, atau mengubah status.</span><span><CheckCheck size={14} />Progres tersimpan</span></footer></div> : <div className="course-info"><div className="info-banner"><Sparkles size={20} /><div><strong>16 pertemuan khusus untuk {selected.name}</strong><p>Progres, tugas, dan kehadiran dipisahkan untuk setiap mata kuliah.</p></div></div><dl className="course-details"><div><dt>Kode mata kuliah</dt><dd>{selected.code}</dd></div><div><dt>Jumlah SKS</dt><dd>{selected.credits} SKS</dd></div><div><dt>Dosen pengampu</dt><dd>{selected.lecturer}</dd></div><div><dt>Jadwal kuliah</dt><dd>{selected.day}, {selected.startTime} – {selected.endTime}</dd></div><div><dt>Ruangan</dt><dd>{selected.room || "Belum diatur"}</dd></div><div><dt>Pertemuan pertama</dt><dd>{formatDate(selected.startDate)}</dd></div></dl><button className="button button-secondary" onClick={() => setCourseModal(selected)}><Settings2 size={16} />Edit Informasi Mata Kuliah</button></div>}
          </section>}
        </>}
        {view === "overview" && <Overview courses={courses} onSelect={(id) => { selectCourse(id); setView("courses"); }} onMeeting={openMeeting} />}
        {view === "schedule" && <Schedule courses={courses} onMeeting={openMeeting} />}
        {view === "assignments" && <AssignmentsView courses={courses} assignments={assignments} onAdd={() => setAssignmentModal("new")} onEdit={setAssignmentModal} onDelete={setDeleteAssignment} onStatus={setAssignmentStatus} />}
        {view === "notes" && <Notes notes={notes} courses={courses} onAdd={() => setNoteModal(true)} onDelete={async (id) => { try { await api(`/api/notes?id=${id}`, { method: "DELETE" }); setNotes((previous) => previous.filter((n) => n.id !== id)); setToast("Catatan berhasil dihapus."); } catch (e) { setToast(e instanceof Error ? e.message : "Catatan gagal dihapus."); } }} />}
        <footer className="page-footer"><span>Belajar terarah. Semester lebih bermakna.</span><span>Made for your academic journey <Sparkles size={12} /></span></footer>
      </main>
    </div>
    {courseModal && <CourseModal course={courseModal === "new" ? undefined : courseModal} onClose={closeCourse} onSave={saveCourse} />}
    {selectedMeeting && meetingCourse && <MeetingModal course={meetingCourse} meeting={selectedMeeting} onClose={closeMeeting} onSave={saveMeeting} />}
    {assignmentModal && <AssignmentModal assignment={assignmentModal === "new" ? undefined : assignmentModal} courses={courses} selectedCourseId={selected?.id} onClose={closeAssignment} onSave={saveAssignment} />}
    {deleteTarget && <Modal title="Hapus Mata Kuliah?" description="Tindakan ini tidak dapat dibatalkan." icon={<Trash2 size={23} />} onClose={() => setDeleteTarget(null)}><div className="modal-form"><p className="delete-copy"><strong>{deleteTarget.name}</strong> beserta 16 pertemuan, daftar kehadiran, dan tugasnya akan dihapus. Mata kuliah lainnya tidak terpengaruh.</p><footer className="modal-footer"><button className="button button-secondary" onClick={() => setDeleteTarget(null)}>Batal</button><button className="button button-danger" onClick={deleteCourse} disabled={deleteBusy}>{deleteBusy ? <LoaderCircle size={16} className="spin" /> : <Trash2 size={16} />}Hapus Mata Kuliah</button></footer></div></Modal>}
    {deleteAssignment && <Modal title="Hapus Tugas?" description="Tugas akan dihapus dari mata kuliah ini." icon={<Trash2 size={23} />} onClose={() => setDeleteAssignment(null)}><div className="modal-form"><p className="delete-copy">Hapus <strong>{deleteAssignment.title}</strong>? Tindakan ini tidak dapat dibatalkan.</p><footer className="modal-footer"><button className="button button-secondary" onClick={() => setDeleteAssignment(null)}>Batal</button><button className="button button-danger" disabled={deleteBusy} onClick={removeAssignment}>{deleteBusy ? <LoaderCircle size={16} className="spin" /> : <Trash2 size={16} />}Hapus Tugas</button></footer></div></Modal>}
    {noteModal && <NoteModal courses={courses} onClose={() => setNoteModal(false)} onSave={async (input) => { const data = await api<{ note: Note }>("/api/notes", { method: "POST", body: JSON.stringify(input) }); setNotes((previous) => [...previous, data.note]); setToast("Catatan baru berhasil disimpan."); }} />}
    {settings && <SettingsModal name={name} studentId={studentId} onClose={() => setSettings(false)} onSave={(newName, id) => { setName(newName); setStudentId(id); setSettings(false); setToast("Profil berhasil diperbarui."); }} />}
    {help && <Modal title="Selamat datang di kuliah." description="Teman belajar untuk semester yang lebih terarah." icon={<GraduationCap size={25} />} onClose={() => setHelp(false)}><div className="modal-form help-content"><div><span>1</span><section><h3>Tambahkan mata kuliahmu</h3><p>Isi nama, kode, dosen, dan jadwal. Setiap mata kuliah otomatis mendapatkan 16 pertemuan dan daftar kehadiran 31 mahasiswa.</p></section></div><div><span>2</span><section><h3>Isi kehadiran per pertemuan</h3><p>Pilih mata kuliah dan nomor pertemuan, lalu ubah status setiap mahasiswa. Gunakan “Isi semua hadir” untuk mengisi status yang masih kosong.</p></section></div><div><span>3</span><section><h3>Kelola tugas kuliah</h3><p>Buka Tugas Kuliah untuk menambah tugas, mengatur tenggat dan prioritas, serta menandai tugas selesai.</p></section></div><footer className="modal-footer"><button className="button button-primary" onClick={() => { setHelp(false); setCourseModal("new"); }}><Plus size={17} />Tambahkan Mata Kuliah</button></footer></div></Modal>}
    {rps && selected && <Modal title="Rencana Pembelajaran Semester" description={`${selected.name} · ${selected.code} · ${selected.credits} SKS`} icon={<FileText size={23} />} onClose={() => setRps(false)} wide><div className="modal-form"><div className="rps-summary"><span><GraduationCap size={16} />{selected.lecturer}</span><span><CalendarDays size={16} />{selected.day}, {selected.startTime} – {selected.endTime}</span></div><div className="rps-table"><div className="rps-table-head"><span>Pertemuan</span><span>Topik pembelajaran</span><span>Status</span></div>{selected.meetings.map((meeting) => <button key={meeting.id} onClick={() => { setRps(false); openMeeting(selected, meeting); }}><strong>{String(meeting.number).padStart(2, "0")}</strong><span>{meeting.title}<small>{formatDate(meeting.date)}</small></span><StatusPill status={meeting.status} /></button>)}</div><footer className="modal-footer"><button className="button button-secondary" onClick={() => setRps(false)}>Tutup</button><button className="button button-primary" onClick={() => { exportCourses([selected], `RPS-${selected.code}.csv`); setToast("RPS berhasil diekspor."); }}><ArrowDownToLine size={16} />Unduh RPS</button></footer></div></Modal>}
    {toast && <div className="toast" role="status"><span><Check size={17} /></span><p>{toast}</p><button aria-label="Tutup pesan" onClick={() => setToast("")}><X size={15} /></button></div>}
  </div>;
}

function NoteModal({ courses, onClose, onSave }: { courses: Course[]; onClose: () => void; onSave: (input: { title: string; content: string; courseId: string }) => Promise<void> }) {
  const [title, setTitle] = useState(""); const [content, setContent] = useState(""); const [courseId, setCourseId] = useState(""); const [saving, setSaving] = useState(false); const [error, setError] = useState("");
  async function submit(event: FormEvent) { event.preventDefault(); setSaving(true); try { await onSave({ title, content, courseId }); onClose(); } catch (e) { setError(e instanceof Error ? e.message : "Catatan gagal disimpan."); } finally { setSaving(false); } }
  return <Modal title="Tambah Catatan" description="Simpan hal penting agar tidak terlupakan." icon={<FileText size={23} />} onClose={onClose}><form className="modal-form" onSubmit={submit}><label className="field">Judul catatan<input required maxLength={150} placeholder="Contoh: Rangkuman pertemuan 7" value={title} onChange={(e) => setTitle(e.target.value)} /></label><label className="field">Mata kuliah<select value={courseId} onChange={(e) => setCourseId(e.target.value)}><option value="">Catatan pribadi</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}</select></label><label className="field">Isi catatan<textarea required rows={6} maxLength={10000} placeholder="Tulis catatanmu di sini..." value={content} onChange={(e) => setContent(e.target.value)} /></label>{error && <p className="form-error">{error}</p>}<footer className="modal-footer"><button type="button" className="button button-secondary" onClick={onClose}>Batal</button><button type="submit" className="button button-primary" disabled={saving}>{saving ? <LoaderCircle size={16} className="spin" /> : <Plus size={16} />}Simpan Catatan</button></footer></form></Modal>;
}

function SettingsModal({ name, studentId, onClose, onSave }: { name: string; studentId: string; onClose: () => void; onSave: (name: string, studentId: string) => void }) {
  const [newName, setNewName] = useState(name); const [id, setId] = useState(studentId);
  return <Modal title="Pengaturan Profil" description="Personalisasi workspace akademikmu." icon={<Settings2 size={23} />} onClose={onClose}><form className="modal-form" onSubmit={(e) => { e.preventDefault(); onSave(newName.trim(), id.trim()); }}><div className="profile-preview"><Avatar name={name} /><div><strong>{name}</strong><p>Mahasiswa Teknik Informatika</p></div></div><label className="field">Nama lengkap<input required maxLength={60} value={newName} onChange={(e) => setNewName(e.target.value)} /></label><label className="field">Nomor induk mahasiswa<input required maxLength={30} value={id} onChange={(e) => setId(e.target.value)} /></label><div className="info-banner"><Info size={18} /><p>Semester aktif: Genap 2025/2026. Preferensi profil disimpan di perangkat ini.</p></div><footer className="modal-footer"><button type="button" className="button button-secondary" onClick={onClose}>Batal</button><button type="submit" className="button button-primary"><Check size={16} />Simpan Perubahan</button></footer></form></Modal>;
}
