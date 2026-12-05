import crypto from "crypto";
import { getSupabaseAdmin } from "./supabase-admin";

export interface Product {
  id: string;
  name: string;
  code: string;
  price: string;
  frontImage: string;
  backImage: string;
  youtubeUrl?: string;
  createdAt: string;
}

export interface VideoItem {
  id: string;
  title: string;
  youtubeUrl: string;
  createdAt: string;
}

export interface StoreData {
  settings: {
    whatsappNumber: string;
    youtubeChannelUrl: string;
  };
  products: Product[];
  videos: VideoItem[];
}

export const ADMIN_COOKIE_NAME = "rk_admin_session";

function getSessionSecret(): string {
  const secret =
    process.env.ADMIN_SESSION_SECRET ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.ADMIN_PASSWORD;
  if (!secret) {
    throw new Error("ADMIN_PASSWORD یا کلید نشست سرور تنظیم نشده است.");
  }
  return secret;
}

export function verifyAdminPassword(inputPassword: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !inputPassword) return false;

  const expectedHash = crypto.createHash("sha256").update(expected).digest();
  const inputHash = crypto.createHash("sha256").update(inputPassword).digest();
  return crypto.timingSafeEqual(expectedHash, inputHash);
}

export function createAdminSessionToken(): string {
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const payload = String(expiresAt);
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string | null): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;

  const expiresAt = Number(payload);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;

  try {
    const expectedSig = crypto
      .createHmac("sha256", getSessionSecret())
      .update(payload)
      .digest("hex");
    const sigBuf = Buffer.from(sig, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(sigBuf, expectedBuf);
  } catch {
    return false;
  }
}

function getCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) {
      return decodeURIComponent(rest.join("="));
    }
  }
  return null;
}

export function isAuthorized(req: Request): boolean {
  const headerPass = req.headers.get("x-admin-password") || "";
  if (verifyAdminPassword(headerPass)) {
    return true;
  }

  const cookieToken = getCookieValue(req.headers.get("cookie"), ADMIN_COOKIE_NAME);
  return verifyAdminSessionToken(cookieToken);
}

export async function readStore(): Promise<StoreData> {
  const supabase = getSupabaseAdmin();

  const [productsRes, videosRes, settingsRes] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, code, price, front_image, back_image, youtube_url, created_at")
      .order("created_at", { ascending: false }),
    supabase
      .from("videos")
      .select("id, title, youtube_url, created_at")
      .order("created_at", { ascending: false }),
    supabase
      .from("settings")
      .select("whatsapp_number, youtube_channel_url")
      .eq("id", 1)
      .maybeSingle(),
  ]);

  if (productsRes.error) throw new Error(productsRes.error.message);
  if (videosRes.error) throw new Error(videosRes.error.message);
  if (settingsRes.error) throw new Error(settingsRes.error.message);

  return {
    settings: {
      whatsappNumber: settingsRes.data?.whatsapp_number || "93700000000",
      youtubeChannelUrl: settingsRes.data?.youtube_channel_url || "https://www.youtube.com/@rk-production-studio",
    },
    products: (productsRes.data || []).map((row) => ({
      id: row.id,
      name: row.name,
      code: row.code,
      price: row.price,
      frontImage: row.front_image,
      backImage: row.back_image,
      youtubeUrl: row.youtube_url || "",
      createdAt: row.created_at,
    })),
    videos: (videosRes.data || []).map((row) => ({
      id: row.id,
      title: row.title,
      youtubeUrl: row.youtube_url,
      createdAt: row.created_at,
    })),
  };
}