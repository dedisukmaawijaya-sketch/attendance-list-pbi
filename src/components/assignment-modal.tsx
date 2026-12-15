"use client";

import { useState, type FormEvent } from "react";
import { Check, ClipboardList, LoaderCircle, Plus } from "lucide-react";
import type { Assignment, AssignmentInput, Course } from "@/lib/types";
import { ASSIGNMENT_LABELS, PRIORITY_LABELS } from "@/lib/types";
import { Modal } from "./ui";

export function AssignmentModal({ assignment, courses, selectedCourseId, onClose, onSave }: { assignment?: Assignment; courses: Course[]; selectedCourseId?: string; onClose: () => void; onSave: (input: AssignmentInput, id?: string) => Promise<void> }) {
  const [form, setForm] = useState<AssignmentInput>(() => assignment ?? { title: "", description: "", courseId: selectedCourseId ?? courses[0]?.id ?? "", dueDate: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10), priority: "medium", status: "pending" });
  const [saving, setSaving] = useState(false); const [error, setError] = useState("");
  const update = (key: keyof AssignmentInput, value: string) => setForm((previous) => ({ ...previous, [key]: value }));
  async function submit(event: FormEvent) {
    event.preventDefault(); setSaving(true); setError("");
    try { await onSave(form, assignment?.id); onClose(); } catch (e) { setError(e instanceof Error ? e.message : "Tugas gagal disimpan."); } finally { setSaving(false); }
  }
  return <Modal title={assignment ? "Edit Tugas Kuliah" : "Tambah Tugas Kuliah"} description="Simpan tugas, atur tenggat, dan selesaikan satu per satu." icon={<ClipboardList size={23} />} onClose={onClose} wide><form className="modal-form" onSubmit={submit}>
    <label className="field">Judul tugas <span>*</span><input autoFocus required maxLength={180} placeholder="Contoh: Laporan praktikum basis data" value={form.title} onChange={(e) => update("title", e.target.value)} /></label>
    <label className="field">Mata kuliah <span>*</span><select required value={form.courseId} onChange={(e) => update("courseId", e.target.value)}><option value="" disabled>Pilih mata kuliah</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.name} — {course.code}</option>)}</select></label>
    <div className="form-grid"><label className="field">Tenggat pengumpulan <span>*</span><input type="date" required value={form.dueDate} onChange={(e) => update("dueDate", e.target.value)} /></label><label className="field">Prioritas<select value={form.priority} onChange={(e) => update("priority", e.target.value)}>{Object.entries(PRIORITY_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label></div>
    <label className="field">Status pengerjaan<select value={form.status} onChange={(e) => update("status", e.target.value)}>{Object.entries(ASSIGNMENT_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
    <label className="field">Deskripsi & instruksi<textarea rows={5} maxLength={10000} placeholder="Tulis detail tugas, format pengumpulan, atau tautan materi..." value={form.description} onChange={(e) => update("description", e.target.value)} /></label>
    {error && <p className="form-error" role="alert">{error}</p>}<footer className="modal-footer"><button type="button" className="button button-secondary" onClick={onClose}>Batal</button><button type="submit" className="button button-primary" disabled={saving}>{saving ? <LoaderCircle size={16} className="spin" /> : assignment ? <Check size={16} /> : <Plus size={16} />}{saving ? "Menyimpan..." : assignment ? "Simpan Perubahan" : "Tambah Tugas"}</button></footer>
  </form></Modal>;
}
