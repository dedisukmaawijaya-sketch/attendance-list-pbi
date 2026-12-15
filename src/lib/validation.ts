import { COLORS, DAYS, dateForDay, type CourseInput } from "./types";

export function validateCourse(input: unknown): CourseInput | null {
  if (!input || typeof input !== "object") return null;
  const c = input as Record<string, unknown>;
  const string = (key: string) => typeof c[key] === "string" ? (c[key] as string).trim() : "";
  const name = string("name");
  const code = string("code");
  const lecturer = string("lecturer");
  const day = string("day");
  const startTime = string("startTime");
  const endTime = string("endTime");
  const startDate = string("startDate");
  const credits = Number(c.credits);
  if (!name || name.length > 120 || !code || code.length > 20 || !lecturer || lecturer.length > 120 || !DAYS.includes(day) || !/^\d{2}:\d{2}$/.test(startTime) || !/^\d{2}:\d{2}$/.test(endTime) || endTime <= startTime || !/^\d{4}-\d{2}-\d{2}$/.test(startDate) || Number.isNaN(new Date(startDate).getTime()) || !Number.isInteger(credits) || credits < 1 || credits > 8 || !COLORS.includes(c.color as CourseInput["color"])) return null;
  return { name, code, lecturer, day, startTime, endTime, startDate: dateForDay(startDate, day), credits, color: c.color as CourseInput["color"], room: string("room").slice(0, 100) };
}

export function validId(id: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}
