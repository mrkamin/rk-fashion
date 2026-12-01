import { NextResponse } from "next/server";
import { isAuthorized, readStore, writeStore } from "@/lib/db";

export async function POST(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  }

  const { whatsappNumber, youtubeChannelUrl } = await req.json();
  const store = await readStore();

  if (whatsappNumber) {
    store.settings.whatsappNumber = String(whatsappNumber).replace(/[^0-9]/g, "");
  }
  if (youtubeChannelUrl !== undefined) {
    store.settings.youtubeChannelUrl = String(youtubeChannelUrl).trim();
  }

  await writeStore(store);
  return NextResponse.json(store.settings);
}