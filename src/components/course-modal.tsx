"use client";

import { useState, type FormEvent } from "react";
import { BookPlus, Check, Info, LoaderCircle, Plus } from "lucide-react";
import { COLORS, DAYS, dateForDay, dayForDate, type Course, type CourseInput } from "@/lib/types";
import { Modal } from "./ui";

export function CourseModal({ course, onClose, onSave }: { course?: Course; onClose: () => void; onSave: (input: CourseInput, id?: string) => Promise<void> }) {
  const [form, setForm] = useState<CourseInput>(course ?? { name: "", code: "", credits: 3, lecturer: "", day: "Senin", startTime: "08:00", endTime: "10:30", room: "", color: "blue", startDate: "2026-02-02" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const update = (key: keyof CourseInput, value: string | number) => setForm((previous) => {
    const next = { ...previous, [key]: value };
    if (key === "day") next.startDate = dateForDay(previous.startDate, String(value));
    if (key === "startDate" && /^\d{4}-\d{2}-\d{2}$/.test(String(value)) && !Number.isNaN(new Date(String(value)).getTime())) next.day = dayForDate(String(value));
    return next;
  });
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (form.endTime <= form.startTime) { setError("Waktu selesai harus setelah waktu mulai."); return; }
    setSaving(true); setError("");
    try { await onSave(form, course?.id); onClose(); } catch (e) { setError(e instanceof Error ? e.message : "Mata kuliah gagal disimpan."); } finally { setSaving(false); }
  }
  return <Modal title={course ? "Edit Mata Kuliah" : "Tambahkan Mata Kuliah"} description={course ? "Perbarui informasi dan jadwal mata kuliah." : "Atur mata kuliah baru dan mulai perjalanan belajarmu."} icon={<BookPlus size={23} />} onClose={onClose} wide>
    <form onSubmit={submit} className="modal-form"><div className="info-banner"><Info size={19} /><div><strong>16 pertemuan, otomatis untuk setiap mata kuliah</strong><p>16 jadwal mingguan dan daftar kehadiran 31 mahasiswa otomatis tersedia. Pertemuan 8 untuk UTS dan 16 untuk UAS.</p></div></div>
      <div className="form-grid"><label className="field field-full">Nama mata kuliah <span>*</span><input autoFocus required maxLength={120} placeholder="Contoh: Pemrograman Mobile" value={form.name} onChange={(e) => update("name", e.target.value)} /></label>
        <label className="field">Kode mata kuliah <span>*</span><input required maxLength={20} placeholder="Contoh: IF2407" value={form.code} onChange={(e) => update("code", e.target.value)} /></label>
        <label className="field">Jumlah SKS <span>*</span><select value={form.credits} onChange={(e) => update("credits", Number(e.target.value))}>{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n} SKS</option>)}</select></label>
        <label className="field field-full">Dosen pengampu <span>*</span><input required maxLength={120} placeholder="Nama lengkap dan gelar dosen" value={form.lecturer} onChange={(e) => update("lecturer", e.target.value)} /></label>
        <label className="field">Hari kuliah <span>*</span><select value={form.day} onChange={(e) => update("day", e.target.value)}>{DAYS.map((day) => <option key={day}>{day}</option>)}</select></label>
        <label className="field">Ruangan<input maxLength={100} placeholder="Contoh: Lab. Komputer 1" value={form.room} onChange={(e) => update("room", e.target.value)} /></label>
        <label className="field">Waktu mulai <span>*</span><input type="time" required value={form.startTime} onChange={(e) => update("startTime", e.target.value)} /></label>
        <label className="field">Waktu selesai <span>*</span><input type="time" required value={form.endTime} onChange={(e) => update("endTime", e.target.value)} /></label>
        <label className="field">Tanggal pertemuan pertama <span>*</span><input type="date" required value={form.startDate} onChange={(e) => update("startDate", e.target.value)} /></label>
        <div className="field">Warna mata kuliah<div className="color-picker">{COLORS.map((color) => <button key={color} type="button" className={`color-swatch color-${color} ${form.color === color ? "chosen" : ""}`} aria-label={`Warna ${color}`} aria-pressed={form.color === color} onClick={() => update("color", color)}>{form.color === color && <Check size={15} />}</button>)}</div></div>
      </div>{error && <p className="form-error" role="alert">{error}</p>}
      <footer className="modal-footer"><button type="button" className="button button-secondary" onClick={onClose}>Batal</button><button className="button button-primary" type="submit" disabled={saving}>{saving ? <LoaderCircle size={17} className="spin" /> : course ? <Check size={17} /> : <Plus size={17} />}{saving ? "Menyimpan..." : course ? "Simpan Perubahan" : "Tambahkan Mata Kuliah"}</button></footer>
    </form>
  </Modal>;
}
