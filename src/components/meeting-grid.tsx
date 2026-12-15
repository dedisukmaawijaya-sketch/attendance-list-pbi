"use client";

import { CalendarDays, CheckCircle2, Circle, Flag, PlayCircle } from "lucide-react";
import type { Meeting } from "@/lib/types";
import { formatDate } from "@/lib/types";

export function MeetingGrid({ meetings, onSelect }: { meetings: Meeting[]; onSelect: (meeting: Meeting) => void }) {
  return <div className="meeting-grid">{meetings.map((meeting) => <button key={meeting.id} className={`meeting-card meeting-${meeting.status} ${meeting.number === 8 || meeting.number === 16 ? "meeting-exam" : ""}`} onClick={() => onSelect(meeting)}>
    <div className="meeting-top"><span>PERTEMUAN {String(meeting.number).padStart(2, "0")}</span>{meeting.status === "completed" ? <CheckCircle2 size={17} className="completed-icon" /> : meeting.status === "ongoing" ? <PlayCircle size={17} className="ongoing-icon" /> : <Circle size={16} className="upcoming-icon" />}</div>
    <h4>{meeting.title}</h4>
    <div className="meeting-bottom"><span><CalendarDays size={12} />{formatDate(meeting.date)}</span>{meeting.status === "ongoing" ? <span className="today-pill">Hari ini</span> : meeting.number === 8 || meeting.number === 16 ? <span className="exam-pill"><Flag size={10} />{meeting.number === 8 ? "UTS" : "UAS"}</span> : meeting.status === "completed" ? <span className="completed-label">Selesai</span> : <span className="upcoming-label">Terjadwal</span>}</div>
  </button>)}</div>;
}
