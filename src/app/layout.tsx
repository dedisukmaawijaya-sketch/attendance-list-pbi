import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./academic.css";

export const metadata: Metadata = {
  title: "kuliah. — Kehadiran, Progres & Tugas Kuliah",
  description: "Kelola 31 mahasiswa, 16 pertemuan setiap mata kuliah, daftar kehadiran, progres belajar, dan tugas perkuliahan dalam satu workspace.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="id"><head><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" /></head><body>{children}</body></html>;
}
