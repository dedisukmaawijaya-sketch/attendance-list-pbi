"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { initials } from "@/lib/types";
import { BookOpen, BrainCircuit, Check, Code2, Database, Network, PanelsTopLeft, Workflow, X } from "lucide-react";
import type { Course, MeetingStatus } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";

export function CourseIcon({ course, size = 22 }: { course: Pick<Course, "name" | "color">; size?: number }) {
  const name = course.name.toLowerCase();
  const Icon = name.includes("web") ? Code2 : name.includes("basis data") ? Database : name.includes("interaksi") ? PanelsTopLeft : name.includes("jaringan") ? Network : name.includes("rekayasa") ? Workflow : name.includes("kecerdasan") ? BrainCircuit : BookOpen;
  return <span className={`course-icon color-${course.color}`}><Icon size={size} strokeWidth={1.8} /></span>;
}

export function StatusPill({ status, today = false }: { status: MeetingStatus; today?: boolean }) {
  return <span className={`status-pill status-${status}`}>{status === "completed" ? <Check size={11} /> : <i />}{today && status === "ongoing" ? "Hari ini" : STATUS_LABELS[status]}</span>;
}

export function Modal({ title, description, icon, children, onClose, wide = false }: { title: string; description?: string; icon?: ReactNode; children: ReactNode; onClose: () => void; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab") {
        const elements = ref.current?.querySelectorAll<HTMLElement>('button, input, select, textarea, a[href], [tabindex="0"]');
        if (!elements?.length) return;
        const first = elements[0];
        const last = elements[elements.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", keydown);
    return () => { document.body.style.overflow = oldOverflow; document.removeEventListener("keydown", keydown); previous?.focus(); };
  }, [onClose]);
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className={`modal ${wide ? "modal-wide" : ""}`} ref={ref} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
      <header className="modal-header"><div className="modal-heading">{icon && <span className="modal-icon">{icon}</span>}<div><h2>{title}</h2>{description && <p>{description}</p>}</div></div><button className="icon-button" aria-label="Tutup dialog" onClick={onClose}><X size={20} /></button></header>
      {children}
    </div>
  </div>;
}

export function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description: string; action?: ReactNode }) {
  return <div className="empty-state"><span className="empty-icon">{icon}</span><h3>{title}</h3><p>{description}</p>{action}</div>;
}

export function Avatar({ name, size = "normal" }: { name: string; size?: "small" | "normal" }) {
  return <span className={`avatar ${size === "small" ? "avatar-small" : ""}`} aria-label={name}><span>{initials(name)}</span></span>;
}
