import { test, expect } from "@playwright/test";
import { STUDENTS } from "../src/lib/students";

const base = "http://localhost:3000";

test("31 students, 16 meetings, isolated attendance, CSV, and new course", async ({ page, request }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(base);
  await expect(page.getByRole("heading", { name: "Daftar Kehadiran", exact: true })).toBeVisible();
  await expect(page.locator(".meeting-picker button")).toHaveCount(16);
  await expect(page.locator(".attendance-course")).toHaveCount(6);
  expect((await (await request.get(`${base}/api/students`)).json()).students).toEqual(STUDENTS);
  for (let p = 1; p <= 4; p++) {
    await page.getByRole("button", { name: `Halaman mahasiswa ${p}`, exact: true }).click();
    const names = await page.locator(".student-name strong").allTextContents();
    expect(names).toEqual(STUDENTS.slice((p - 1) * 10, p * 10).map((student) => student.name));
  }
  await page.getByRole("button", { name: "Halaman mahasiswa 1", exact: true }).click();
  await page.screenshot({ path: "artifacts/attendance-desktop.png", fullPage: true });
  const courses = (await (await request.get(`${base}/api/courses`)).json()).courses;
  const first = courses[0];
  const selectedMeeting = first.meetings.find((m: { status: string }) => m.status === "ongoing") ?? first.meetings[0];
  const attendanceControl = page.getByRole("combobox", { name: "Kehadiran Acha Febriasa Semara", exact: true });
  const original = (await (await request.get(`${base}/api/attendance?courseId=${first.id}`)).json()).attendance.find((r: { meetingId: string; studentId: number }) => r.meetingId === selectedMeeting.id && r.studentId === 1)?.status ?? "unmarked";
  try {
    await attendanceControl.selectOption("present");
    await expect(page.getByRole("status")).toContainText("Kehadiran mahasiswa berhasil disimpan");
    await page.reload();
    await expect(attendanceControl).toHaveValue("present");
    const other = selectedMeeting.number === 1 ? 2 : 1;
    await page.getByRole("button", { name: `Pilih pertemuan ${other}`, exact: true }).click();
    await expect(attendanceControl).toHaveValue("unmarked");
    await page.getByRole("button", { name: `Pilih pertemuan ${selectedMeeting.number}`, exact: true }).click();
    await expect(attendanceControl).toHaveValue("present");
    await page.locator(".attendance-course").filter({ hasText: "Basis Data" }).click();
    await expect(attendanceControl).toHaveValue("unmarked");
    await expect(page.locator(".meeting-picker button")).toHaveCount(16);
    await page.locator(".attendance-course").filter({ hasText: "Pemrograman Web" }).click();
    await expect(attendanceControl).toHaveValue("present");
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Ekspor Kehadiran", exact: true }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("Kehadiran-IF2401-16-pertemuan.csv");
  } finally {
    await request.put(`${base}/api/attendance`, { data: { meetingId: selectedMeeting.id, entries: [{ studentId: 1, status: original }] } });
  }
  await page.getByRole("button", { name: "Tambahkan Mata Kuliah", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByPlaceholder("Contoh: Pemrograman Mobile").fill("Pemrograman Mobile Kehadiran");
  await dialog.getByPlaceholder("Contoh: IF2407").fill("IF2599");
  await dialog.getByPlaceholder("Nama lengkap dan gelar dosen").fill("Dr. Fajar Maulana, M.Kom.");
  await dialog.getByRole("button", { name: "Tambahkan Mata Kuliah", exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.getByRole("heading", { name: "Daftar Kehadiran", exact: true })).toBeVisible();
  await expect(page.locator(".meeting-picker button")).toHaveCount(16);
  await expect(page.locator(".student-name strong")).toHaveCount(10);
  const added = (await (await request.get(`${base}/api/courses`)).json()).courses.find((c: { code: string }) => c.code === "IF2599");
  expect(added.meetings).toHaveLength(16);
  await request.delete(`${base}/api/courses/${added.id}`);
  expect(errors).toEqual([]);
});

test("assignment creation, status, editing, filtering, and deletion", async ({ page, request }) => {
  await page.goto(base);
  await page.getByRole("button", { name: /Tugas Kuliah/ }).first().click();
  await expect(page.getByRole("heading", { name: "Tugas Kuliah", exact: true })).toBeVisible();
  await expect(page.locator(".assignment-card")).toHaveCount(8);
  await page.screenshot({ path: "artifacts/assignments-desktop.png", fullPage: true });
  await page.getByRole("button", { name: "Tambah Tugas", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByPlaceholder("Contoh: Laporan praktikum basis data").fill("Tugas pengujian kehadiran");
  await dialog.getByPlaceholder("Tulis detail tugas, format pengumpulan, atau tautan materi...").fill("Tugas khusus untuk pengujian penyimpanan.");
  await dialog.getByRole("button", { name: "Tambah Tugas", exact: true }).click();
  await expect(dialog).not.toBeVisible();
  const task = (await (await request.get(`${base}/api/assignments`)).json()).assignments.find((t: { title: string }) => t.title === "Tugas pengujian kehadiran");
  try {
    await page.getByRole("textbox", { name: "Cari tugas", exact: true }).fill("Tugas pengujian");
    await expect(page.locator(".assignment-card")).toHaveCount(1);
    await page.getByRole("button", { name: "Selesaikan Tugas pengujian kehadiran", exact: true }).click();
    await expect(page.getByRole("combobox", { name: "Status tugas Tugas pengujian kehadiran", exact: true })).toHaveValue("done");
    await page.reload();
    await page.getByRole("textbox", { name: "Cari tugas", exact: true }).fill("Tugas pengujian");
    await expect(page.getByRole("combobox", { name: "Status tugas Tugas pengujian kehadiran", exact: true })).toHaveValue("done");
    await page.getByRole("button", { name: "Edit Tugas pengujian kehadiran", exact: true }).click();
    await page.getByRole("dialog").getByPlaceholder("Contoh: Laporan praktikum basis data").fill("Tugas pengujian diperbarui");
    await page.getByRole("button", { name: "Simpan Perubahan", exact: true }).click();
    await expect(page.getByRole("dialog")).not.toBeVisible();
    await expect(page.locator(".assignment-card h3")).toContainText("Tugas pengujian diperbarui");
    await page.getByRole("button", { name: "Hapus Tugas pengujian diperbarui", exact: true }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Hapus Tugas", exact: true }).click();
    await expect(page.getByRole("dialog")).not.toBeVisible();
    await expect(page.locator(".assignment-card")).toHaveCount(0);
  } finally { await request.delete(`${base}/api/assignments/${task.id}`); }
});

test("mobile attendance and task navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base);
  await expect(page.locator(".meeting-picker button")).toHaveCount(16);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: "artifacts/attendance-mobile.png", fullPage: true });
  await page.getByRole("button", { name: "Buka menu", exact: true }).click();
  await page.getByRole("button", { name: /Tugas Kuliah/ }).first().click();
  await expect(page.getByRole("heading", { name: "Tugas Kuliah", exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
