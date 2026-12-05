import { NextResponse } from "next/server";
import { isAuthorized } from "@/lib/db";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function POST(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  }

  try {
    const { whatsappNumber, youtubeChannelUrl } = await req.json();
    const supabase = getSupabaseAdmin();

    const { data: current } = await supabase
      .from("settings")
      .select("whatsapp_number, youtube_channel_url")
      .eq("id", 1)
      .maybeSingle();

    const nextWhatsapp = whatsappNumber
      ? String(whatsappNumber).replace(/[^0-9]/g, "")
      : current?.whatsapp_number || "93700000000";

    const nextYoutube =
      youtubeChannelUrl !== undefined
        ? String(youtubeChannelUrl).trim()
        : current?.youtube_channel_url || "https://youtube.com";

    const { error } = await supabase.from("settings").upsert({
      id: 1,
      whatsapp_number: nextWhatsapp,
      youtube_channel_url: nextYoutube,
    });

    if (error) throw new Error(error.message);

    return NextResponse.json({
      whatsappNumber: nextWhatsapp,
      youtubeChannelUrl: nextYoutube,
    });
  } catch (err) {
    console.error("Settings update error:", err);
    return NextResponse.json({ error: "خطا در ذخیره تنظیمات" }, { status: 500 });
  }
}