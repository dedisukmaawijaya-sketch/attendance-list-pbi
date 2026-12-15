import { NextResponse } from "next/server";
import { getStudents } from "@/lib/academic-service";

export async function GET() {
  try { return NextResponse.json({ students: await getStudents() }); }
  catch (error) { console.error("GET students:", error); return NextResponse.json({ error: "Daftar mahasiswa belum dapat dimuat." }, { status: 500 }); }
}
