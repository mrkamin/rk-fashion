import { NextResponse } from "next/server";
import { ADMIN_PASSWORD } from "../../../lib/db";

export async function POST(req: Request) {
  const body = await req.json();
  if (body.password === ADMIN_PASSWORD) {
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "رمز عبور اشتباه است" }, { status: 401 });
}