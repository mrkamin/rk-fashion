import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    { error: "تصاویر جدید از Supabase Storage بارگذاری می‌شوند" },
    { status: 404 }
  );
}