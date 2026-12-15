"use client";

import { useState, type FormEvent } from "react";
import { CalendarDays, Check, LoaderCircle, NotebookPen } from "lucide-react";
import type { Course, Meeting, MeetingStatus } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";
import { Modal } from "./ui";

export function MeetingModal({ course, meeting, onClose, onSave }: { course: Course; meeting: Meeting; onClose: () => void; onSave: (meeting: Meeting) => Promise<void> }) {
  const [form, setForm] = useState(meeting);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function save(status = form.status) {
    setSaving(true); setError("");
    try { await onSave({ ...form, status }); onClose(); } catch (e) { setError(e instanceof Error ? e.message : "Perubahan gagal disimpan."); } finally { setSaving(false); }
  }
  const submit = (event: FormEvent) => { event.preventDefault(); void save(); };
  return <Modal title={`Pertemuan ${String(meeting.number).padStart(2, "0")}`} description={course.name} icon={<CalendarDays size={23} />} onClose={onClose}>
    <form className="modal-form" onSubmit={submit}><div className="meeting-meta"><span>{course.code}</span><i />{course.day}, {course.startTime} – {course.endTime}<i />{course.room || "Ruangan belum diatur"}</div>
      <label className="field">Topik pertemuan<input required maxLength={160} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
      <div className="form-grid"><label className="field">Tanggal pertemuan<input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label><label className="field">Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as MeetingStatus })}>{Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div>
      <label className="field"><span className="field-inline"><NotebookPen size={15} />Catatan pertemuan</span><textarea rows={5} maxLength={10000} placeholder="Tulis rangkuman materi, tugas, atau hal penting lainnya..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label><p className="field-hint">Catatan tersimpan khusus untuk pertemuan ini.</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      <footer className="modal-footer"><button type="button" className="button button-secondary" onClick={onClose}>Tutup</button>{form.status !== "completed" && <button type="button" className="button button-success" disabled={saving} onClick={() => void save("completed")}><Check size={16} />Tandai Selesai</button>}<button type="submit" className="button button-primary" disabled={saving}>{saving ? <LoaderCircle size={16} className="spin" /> : <Check size={16} />}{saving ? "Menyimpan..." : "Simpan"}</button></footer>
    </form>
  </Modal>;
}
