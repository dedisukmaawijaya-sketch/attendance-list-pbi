import { test, expect } from "@playwright/test";

const base = "http://localhost:3000";

test("course-specific meetings, add course, persistence, and responsive layout", async ({ page, request }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(base);
  await page.getByRole("button", { name: "Mata Kuliah", exact: false }).filter({ has: page.locator(".nav-count") }).click();
  await expect(page.getByRole("heading", { name: "Mata Kuliah", exact: true })).toBeVisible();
  await expect(page.locator(".meeting-card")).toHaveCount(16);
  await expect(page.locator(".course-card")).toHaveCount(3);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "artifacts/dashboard-desktop.png", fullPage: true });
  await page.getByRole("button", { name: "Lihat 16 pertemuan Basis Data", exact: true }).click();
  await expect(page.locator(".meeting-card")).toHaveCount(16);
  await expect(page.locator(".meeting-card").first()).toContainText("Pengantar Basis Data");
  await page.getByRole("button", { name: "Lihat 16 pertemuan Pemrograman Web", exact: true }).click();
  await expect(page.locator(".meeting-card").first()).toContainText("Pengantar Pemrograman Web");
  await page.getByRole("button", { name: "Lihat semua", exact: true }).click();
  await expect(page.locator(".course-card")).toHaveCount(6);
  await page.getByRole("textbox", { name: "Cari mata kuliah", exact: true }).fill("Jaringan");
  await expect(page.locator(".course-card")).toHaveCount(1);
  await page.getByRole("button", { name: "Hapus pencarian", exact: true }).click();
  await page.getByRole("button", { name: "Tambahkan Mata Kuliah", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByPlaceholder("Contoh: Pemrograman Mobile").fill("Pemrograman Mobile Uji");
  await dialog.getByPlaceholder("Contoh: IF2407").fill("IF2499");
  await dialog.getByPlaceholder("Nama lengkap dan gelar dosen").fill("Dr. Fajar Maulana, M.Kom.");
  await dialog.getByPlaceholder("Contoh: Lab. Komputer 1").fill("Lab. Mobile");
  await dialog.getByRole("button", { name: "Warna teal", exact: true }).click();
  await dialog.getByRole("button", { name: "Tambahkan Mata Kuliah", exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.locator(".selected-course-title h2")).toContainText("Pemrograman Mobile Uji");
  await expect(page.locator(".meeting-card")).toHaveCount(16);
  await expect(page.locator(".meeting-card").nth(7)).toContainText("Ujian Tengah Semester");
  await expect(page.locator(".meeting-card").nth(15)).toContainText("Ujian Akhir Semester");
  const added = (await (await request.get(`${base}/api/courses`)).json()).courses.find((c: { code: string }) => c.code === "IF2499");
  expect(added.meetings).toHaveLength(16);
  try {
    await page.locator(".meeting-card").first().click();
    await page.getByRole("dialog").getByPlaceholder("Tulis rangkuman materi, tugas, atau hal penting lainnya...").fill("Catatan pengujian tersimpan khusus untuk mata kuliah baru.");
    await page.getByRole("button", { name: "Tandai Selesai", exact: true }).click();
    await expect(page.getByRole("dialog")).not.toBeVisible();
    await expect(page.locator(".meeting-card").first()).toHaveClass(/meeting-completed/);
    await page.reload();
    await expect(page.locator(".selected-course-title h2")).toContainText("Pemrograman Mobile Uji");
    const saved = (await (await request.get(`${base}/api/courses`)).json()).courses.find((c: { id: string }) => c.id === added.id);
    expect(saved.meetings[0].status).toBe("completed");
    expect(saved.meetings[0].notes).toContain("Catatan pengujian");
    expect(saved.meetings).toHaveLength(16);
  } finally {
    await request.delete(`${base}/api/courses/${added.id}`);
  }
  await page.reload();
  await page.getByRole("button", { name: "Jadwal Kuliah", exact: true }).click();
  await expect(page.locator(".week-day")).toHaveCount(7);
  await expect(page.locator(".schedule-event")).toHaveCount(6);
  await page.getByRole("button", { name: "Catatan", exact: true }).click();
  await expect(page.locator(".note-card")).toHaveCount(3);
  await page.getByRole("button", { name: "Mata Kuliah", exact: false }).filter({ has: page.locator(".nav-count") }).click();
  await expect(page.locator(".meeting-card")).toHaveCount(16);
  expect(errors).toEqual([]);
});

test("mobile layout and add-course dialog", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base);
  await page.getByRole("button", { name: "Buka menu", exact: true }).click();
  await page.getByRole("button", { name: "Mata Kuliah", exact: false }).filter({ has: page.locator(".nav-count") }).click();
  await expect(page.locator(".meeting-card")).toHaveCount(16);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: "artifacts/dashboard-mobile.png", fullPage: true });
  await page.getByRole("button", { name: "Buka menu", exact: true }).click();
  await expect(page.locator(".sidebar-open")).toBeVisible();
  await page.getByRole("button", { name: "Tutup menu", exact: true }).click();
  await page.getByRole("button", { name: "Tambahkan Mata Kuliah", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog").getByText("16 pertemuan, otomatis untuk setiap mata kuliah")).toBeVisible();
  await page.getByRole("button", { name: "Tutup dialog", exact: true }).click();
});
