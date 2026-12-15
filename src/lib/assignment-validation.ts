import type { AssignmentInput } from "./types";
import { validId } from "./validation";

export function validateAssignment(input: unknown): AssignmentInput | null {
  if (!input || typeof input !== "object") return null;
  const data = input as Record<string, unknown>;
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const dueDate = typeof data.dueDate === "string" ? data.dueDate : "";
  if (!title || title.length > 180 || typeof data.courseId !== "string" || !validId(data.courseId) || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate) || Number.isNaN(new Date(dueDate).getTime()) || !["high", "medium", "low"].includes(String(data.priority)) || !["pending", "in_progress", "done"].includes(String(data.status))) return null;
  return { title, courseId: data.courseId, dueDate, priority: data.priority as AssignmentInput["priority"], status: data.status as AssignmentInput["status"], description: typeof data.description === "string" ? data.description.trim().slice(0, 10000) : "" };
}
