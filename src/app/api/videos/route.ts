import { NextResponse } from "next/server";
import crypto from "crypto";
import { isAuthorized, readStore, writeStore } from "@/lib/db";

export async function POST(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  }

  const { title, youtubeUrl } = await req.json();
  if (!title || !youtubeUrl) {
    return NextResponse.json(
      { error: "عنوان و لینک یوتیوب الزامی است" },
      { status: 400 }
    );
  }

  const store = await readStore();
  const newVideo = {
    id: crypto.randomUUID(),
    title: String(title).trim(),
    youtubeUrl: String(youtubeUrl).trim(),
    createdAt: new Date().toISOString(),
  };

  store.videos.unshift(newVideo);
  await writeStore(store);

  return NextResponse.json(newVideo, { status: 201 });
}

export async function DELETE(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const store = await readStore();
  store.videos = store.videos.filter((v) => v.id !== id);
  await writeStore(store);

  return NextResponse.json({ ok: true });
}