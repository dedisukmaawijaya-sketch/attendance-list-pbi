import { BookOpen, CheckCheck, ChartNoAxesCombined, Clock3, TrendingUp } from "lucide-react";
import type { Course } from "@/lib/types";

export function Stats({ courses }: { courses: Course[] }) {
  const total = courses.length * 16;
  const completed = courses.reduce((sum, c) => sum + c.meetings.filter((m) => m.status === "completed").length, 0);
  const ongoing = courses.reduce((sum, c) => sum + c.meetings.filter((m) => m.status === "ongoing").length, 0);
  const credits = courses.reduce((sum, c) => sum + c.credits, 0);
  const progress = total ? Math.round(completed / total * 100) : 0;
  return <div className="stats-grid">
    <div className="stat-card"><span className="stat-icon stat-blue"><BookOpen size={22} strokeWidth={1.8} /></span><div><p>Total Mata Kuliah</p><strong>{courses.length}<span className="stat-unit">mata kuliah</span></strong><small><span className="mini-dot blue-dot" />{credits} SKS semester ini</small></div></div>
    <div className="stat-card"><span className="stat-icon stat-green"><CheckCheck size={23} strokeWidth={1.8} /></span><div><p>Pertemuan Selesai</p><strong>{completed}<span className="stat-unit">pertemuan</span></strong><small>Dari {total} pertemuan semester ini</small></div></div>
    <div className="stat-card"><span className="stat-icon stat-orange"><Clock3 size={22} strokeWidth={1.8} /></span><div><p>Pertemuan Tersisa</p><strong>{total - completed}<span className="stat-unit">pertemuan</span></strong><small><span className="mini-dot orange-dot" />{ongoing} pertemuan berlangsung</small></div></div>
    <div className="stat-card"><span className="stat-icon stat-purple"><ChartNoAxesCombined size={22} strokeWidth={1.8} /></span><div><p>Progres Semester</p><strong>{progress}<span className="percent-symbol">%</span><span className="trend-badge"><TrendingUp size={12} />On track</span></strong><small className="stat-progress"><i style={{ width: `${progress}%` }} /></small></div></div>
  </div>;
}
