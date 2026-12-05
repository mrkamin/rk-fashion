import { NextResponse } from "next/server";
import crypto from "crypto";
import { isAuthorized } from "@/lib/db";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const PRODUCT_BUCKET = "product-images";
const MAX_FILE_SIZE = 4 * 1024 * 1024;
const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function resolveImageType(
  file: File
): { ext: string; contentType: string } | null {
  const mime = (file.type || "").toLowerCase();
  if (MIME_TO_EXT[mime]) {
    return {
      ext: MIME_TO_EXT[mime],
      contentType: mime === "image/jpg" ? "image/jpeg" : mime,
    };
  }
  const nameLower = (file.name || "").toLowerCase();
  if (nameLower.endsWith(".jpg") || nameLower.endsWith(".jpeg")) {
    return { ext: "jpg", contentType: "image/jpeg" };
  }
  if (nameLower.endsWith(".png")) {
    return { ext: "png", contentType: "image/png" };
  }
  if (nameLower.endsWith(".webp")) {
    return { ext: "webp", contentType: "image/webp" };
  }
  if (nameLower.endsWith(".gif")) {
    return { ext: "gif", contentType: "image/gif" };
  }
  return null;
}

async function uploadImageToSupabase(file: File): Promise<string> {
  if (!file || file.size === 0) {
    throw new Error("فایل تصویر خالی است.");
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("حجم هر تصویر نباید بیشتر از ۴ مگابایت باشد.");
  }

  const imageInfo = resolveImageType(file);
  if (!imageInfo) {
    throw new Error("فقط تصاویر JPG، PNG، WEBP یا GIF مجاز هستند.");
  }

  const supabase = getSupabaseAdmin();
  const fileName = `${Date.now()}-${crypto.randomUUID()}.${imageInfo.ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await supabase.storage
    .from(PRODUCT_BUCKET)
    .upload(fileName, buffer, {
      contentType: imageInfo.contentType,
      upsert: false,
    });

  if (error) {
    throw new Error(`خطا در آپلود تصویر: ${error.message}`);
  }

  const { data } = supabase.storage.from(PRODUCT_BUCKET).getPublicUrl(fileName);
  return data.publicUrl;
}

function extractStoragePath(url: string): string | null {
  const marker = `/storage/v1/object/public/${PRODUCT_BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  return url.slice(idx + marker.length);
}

export async function POST(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  }

  try {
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

    const [frontImage, backImage] = await Promise.all([
      uploadImageToSupabase(frontFile),
      uploadImageToSupabase(backFile),
    ]);

    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    const supabase = getSupabaseAdmin();

    const { error } = await supabase.from("products").insert({
      id,
      name,
      code,
      price,
      front_image: frontImage,
      back_image: backImage,
      youtube_url: youtubeUrl,
      created_at: createdAt,
    });

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json(
      {
        id,
        name,
        code,
        price,
        frontImage,
        backImage,
        youtubeUrl,
        createdAt,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Product upload error:", err);
    const message = err instanceof Error ? err.message : "خطا در ثبت محصول";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "شناسه محصول الزامی است" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data: existing } = await supabase
      .from("products")
      .select("front_image, back_image")
      .eq("id", id)
      .maybeSingle();

    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) {
      throw new Error(error.message);
    }

    if (existing) {
      const filesToRemove = [
        extractStoragePath(existing.front_image || ""),
        extractStoragePath(existing.back_image || ""),
      ].filter((p): p is string => Boolean(p));

      if (filesToRemove.length > 0) {
        await supabase.storage.from(PRODUCT_BUCKET).remove(filesToRemove);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Product delete error:", err);
    return NextResponse.json({ error: "خطا در حذف محصول" }, { status: 500 });
  }
}