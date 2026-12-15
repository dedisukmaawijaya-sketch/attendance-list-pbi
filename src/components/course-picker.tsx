"use client";

import { Check, Search, Users, X } from "lucide-react";
import { useState } from "react";
import type { Course } from "@/lib/types";
import { CourseIcon, EmptyState } from "./ui";

export function CoursePicker({ courses, selectedId, onSelect }: { courses: Course[]; selectedId: string; onSelect: (id: string) => void }) {
  const [search, setSearch] = useState("");
  const filtered = courses.filter((course) => `${course.name} ${course.code}`.toLowerCase().includes(search.toLowerCase()));
  return <section className="course-picker-section"><div className="section-heading"><div className="section-title"><h2>Pilih mata kuliah</h2><span className="count-badge">{courses.length}</span><span className="picker-hint">Daftar kehadiran terpisah untuk setiap mata kuliah</span></div><div className="search-field"><Search size={15} /><input aria-label="Cari mata kuliah kehadiran" placeholder="Cari mata kuliah..." value={search} onChange={(e) => setSearch(e.target.value)} />{search && <button aria-label="Reset pencarian mata kuliah" onClick={() => setSearch("")}><X size={13} /></button>}</div></div><div className="attendance-courses">{filtered.map((course) => <button key={course.id} className={`attendance-course ${selectedId === course.id ? "selected" : ""}`} onClick={() => onSelect(course.id)} aria-pressed={selectedId === course.id}><CourseIcon course={course} size={19} /><div><strong>{course.name}</strong><span>{course.code}<i />16 pertemuan</span></div>{selectedId === course.id && <span className="picker-check"><Check size={11} /></span>}</button>)}</div>{!filtered.length && <EmptyState icon={<Users size={25} />} title="Mata kuliah tidak ditemukan" description="Coba kata kunci lain untuk menemukan mata kuliah." />}</section>;
}
