"use client";

import { useState } from "react";
import { ArrowUpRight, CalendarDays, Check, Clock3, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import type { Course } from "@/lib/types";
import { courseProgress, initials } from "@/lib/types";
import { CourseIcon } from "./ui";

export function CourseCard({ course, selected, onSelect, onEdit, onDelete }: { course: Course; selected: boolean; onSelect: () => void; onEdit: () => void; onDelete: () => void }) {
  const [menu, setMenu] = useState(false);
  const completed = course.meetings.filter((m) => m.status === "completed").length;
  return <article className={`course-card ${selected ? "selected" : ""}`}>
    <button className="course-main" onClick={onSelect} aria-label={`Lihat 16 pertemuan ${course.name}`} aria-pressed={selected}>
      <div className="course-top"><CourseIcon course={course} /><div><span className="course-code">{course.code}</span><span className="credits">{course.credits} SKS</span></div></div>
      <h3>{course.name}</h3>
      <div className="lecturer"><span className={`lecturer-avatar color-${course.color}`}>{initials(course.lecturer)}</span><span>{course.lecturer}</span></div>
      <div className="course-progress-label"><span><strong>{completed}</strong> / 16 pertemuan</span><strong>{courseProgress(course)}%</strong></div>
      <div className={`progress-track color-${course.color}`}><i style={{ width: `${courseProgress(course)}%` }} /></div>
      <div className="course-footer"><span><CalendarDays size={13} />{course.day}</span><span><Clock3 size={13} />{course.startTime} – {course.endTime}</span><ArrowUpRight size={16} className="course-arrow" /></div>
    </button>
    <div className="course-actions">{selected && <span className="selected-check"><Check size={11} strokeWidth={3} /></span>}<button className="icon-button course-menu-toggle" aria-label={`Opsi ${course.name}`} aria-expanded={menu} onClick={() => setMenu(!menu)}><MoreHorizontal size={19} /></button></div>
    {menu && <><button className="menu-dismiss" aria-label="Tutup opsi" onClick={() => setMenu(false)} /><div className="dropdown-menu course-dropdown"><button onClick={() => { setMenu(false); onEdit(); }}><Pencil size={15} />Edit mata kuliah</button><button className="danger-text" onClick={() => { setMenu(false); onDelete(); }}><Trash2 size={15} />Hapus mata kuliah</button></div></>}
  </article>;
}
