"use client";

import { BookOpen, CalendarDays, ChevronDown, ChevronRight, ClipboardList, GraduationCap, LayoutDashboard, NotebookPen, Settings2, Sparkles, Users, X, CircleHelp } from "lucide-react";
import Link from "next/link";
import type { View } from "@/lib/types";
import { Avatar } from "./ui";

interface Props { view: View; setView: (view: View) => void; courseCount: number; pendingAssignments: number; completed: number; total: number; name: string; open: boolean; onClose: () => void; onSettings: () => void; onHelp: () => void }

export function Sidebar({ view, setView, courseCount, pendingAssignments, completed, total, name, open, onClose, onSettings, onHelp }: Props) {
  const links = [
    { key: "overview" as const, label: "Ringkasan", icon: LayoutDashboard },
    { key: "courses" as const, label: "Mata Kuliah", icon: BookOpen },
    { key: "attendance" as const, label: "Daftar Kehadiran", icon: Users },
    { key: "assignments" as const, label: "Tugas Kuliah", icon: ClipboardList },
    { key: "schedule" as const, label: "Jadwal Kuliah", icon: CalendarDays },
    { key: "notes" as const, label: "Catatan", icon: NotebookPen },
  ];
  return <>
    {open && <div className="sidebar-overlay" onClick={onClose} />}
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <Link className="brand" href="/" aria-label="Kuliah beranda" onClick={() => { setView("attendance"); onClose(); }}><span className="brand-mark"><GraduationCap size={26} strokeWidth={1.8} /></span><span>kuliah<span className="brand-dot">.</span></span></Link>
      <button className="sidebar-close icon-button" aria-label="Tutup menu" onClick={onClose}><X size={20} /></button>
      <div className="workspace-label">STUDENT WORKSPACE</div><div className="sidebar-section-label">MENU UTAMA</div>
      <nav className="main-nav">{links.map(({ key, label, icon: Icon }) => <button key={key} className={`nav-item ${view === key ? "active" : ""}`} onClick={() => { setView(key); onClose(); }}><Icon size={19} strokeWidth={1.8} /><span>{label}</span>{key === "courses" && <span className="nav-count">{courseCount}</span>}{key === "assignments" && pendingAssignments > 0 && <span className={`nav-count assignment-nav-count ${view === key ? "nav-count-active" : ""}`}>{pendingAssignments}</span>}{key !== "courses" && key !== "assignments" && view === key && <span className="nav-dot" />}</button>)}</nav>
      <div className="sidebar-divider" /><div className="sidebar-section-label">PREFERENSI</div><nav className="main-nav"><button className="nav-item" onClick={onSettings}><Settings2 size={19} strokeWidth={1.8} /><span>Pengaturan</span></button><button className="nav-item" onClick={onHelp}><CircleHelp size={19} strokeWidth={1.8} /><span>Pusat Bantuan</span></button></nav>
      <div className="sidebar-spacer" /><div className="semester-card"><div className="semester-decoration"><GraduationCap size={52} strokeWidth={1.1} /><Sparkles className="semester-sparkle" size={18} /></div><span className="semester-eyebrow">SEMESTER AKTIF</span><h3>Semester 4 <span>Genap</span></h3><p>Tahun akademik 2025/2026</p><div className="semester-progress"><i style={{ width: `${total ? completed / total * 100 : 0}%` }} /></div><div className="semester-caption"><span>{completed} dari {total} pertemuan</span><strong>{total ? Math.round(completed / total * 100) : 0}%</strong></div></div>
      <button className="help-link" onClick={onHelp}><span className="help-icon"><Sparkles size={17} /></span><span>Belajar lebih terarah<small>Kenali fitur kuliah.</small></span><ChevronRight size={16} /></button>
      <button className="sidebar-profile" onClick={onSettings}><Avatar name={name} /><span><strong>{name}</strong><small>Mahasiswa • Informatika</small></span><ChevronDown size={15} /></button>
    </aside>
  </>;
}
