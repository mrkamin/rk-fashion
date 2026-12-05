import { NextResponse } from "next/server";
import crypto from "crypto";
import { isAuthorized } from "@/lib/db";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function POST(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  }

  try {
    const { title, youtubeUrl } = await req.json();
    if (!title || !youtubeUrl) {
      return NextResponse.json(
        { error: "عنوان و لینک یوتیوب الزامی است" },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    const cleanTitle = String(title).trim();
    const cleanUrl = String(youtubeUrl).trim();
    const createdAt = new Date().toISOString();

    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from("videos").insert({
      id,
      title: cleanTitle,
      youtube_url: cleanUrl,
      created_at: createdAt,
    });

    if (error) throw new Error(error.message);

    return NextResponse.json(
      { id, title: cleanTitle, youtubeUrl: cleanUrl, createdAt },
      { status: 201 }
    );
  } catch (err) {
    console.error("Video add error:", err);
    return NextResponse.json({ error: "خطا در ثبت ویدیو" }, { status: 500 });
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
        { error: "شناسه ویدیو الزامی است" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from("videos").delete().eq("id", id);
    if (error) throw new Error(error.message);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Video delete error:", err);
    return NextResponse.json({ error: "خطا در حذف ویدیو" }, { status: 500 });
  }
}