import { NextResponse } from "next/server";
import { readStore } from "../../../lib/db";


export const dynamic = "force-dynamic";

export async function GET() {
  const data = await readStore();
  return NextResponse.json(data);
}