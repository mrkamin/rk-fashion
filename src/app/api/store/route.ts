import { NextResponse } from "next/server";
import { readStore } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await readStore();
    return NextResponse.json(data);
  } catch (err) {
    console.error("Store read error:", err);
    return NextResponse.json(
      { error: "خطا در دریافت اطلاعات فروشگاه" },
      { status: 500 }
    );
  }
}