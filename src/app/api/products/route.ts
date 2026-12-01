import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import {
  ensureDirs,
  isAuthorized,
  readStore,
  UPLOADS_DIR,
  writeStore,
} from "@/lib/db";

async function saveImage(file: File): Promise<string> {
  await ensureDirs();
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const ext = path.extname(file.name) || ".jpg";
  const fileName = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
  await fs.writeFile(path.join(UPLOADS_DIR, fileName), buffer);
  return `/api/uploads/${fileName}`;
}

export async function POST(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  }

  const formData = await req.formData();
  const name = String(formData.get("name") || "").trim();
  const code = String(formData.get("code") || "").trim();
  const price = String(formData.get("price") || "").trim();
  const youtubeUrl = String(formData.get("youtubeUrl") || "").trim();

  const frontFile = formData.get("frontImage") as File | null;
  const backFile = formData.get("backImage") as File | null;

  if (!name || !code || !price || !frontFile || !backFile) {
    return NextResponse.json(
      { error: "لطفاً تمام فیلدها و هر دو تصویر (رخ و عقب) را وارد کنید." },
      { status: 400 }
    );
  }

  const frontImage = await saveImage(frontFile);
  const backImage = await saveImage(backFile);

  const store = await readStore();
  const newProduct = {
    id: crypto.randomUUID(),
    name,
    code,
    price,
    frontImage,
    backImage,
    youtubeUrl,
    createdAt: new Date().toISOString(),
  };

  store.products.unshift(newProduct);
  await writeStore(store);

  return NextResponse.json(newProduct, { status: 201 });
}

export async function DELETE(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "شناسه محصول الزامی است" }, { status: 400 });
  }

  const store = await readStore();
  store.products = store.products.filter((p) => p.id !== id);
  await writeStore(store);

  return NextResponse.json({ ok: true });
}