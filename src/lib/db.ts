import fs from "fs/promises";
import path from "path";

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

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "store.json");
export const UPLOADS_DIR = path.join(process.cwd(), "uploads");

export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "rk2026";

const DEFAULT_DATA: StoreData = {
  settings: {
    whatsappNumber: "93700000000", // شماره واتس اپ خود را از پنل ادمین تغییر دهید
    youtubeChannelUrl: "https://youtube.com",
  },
  products: [
    {
      id: "demo-1",
      name: "کورتی کلاسیک لوکس RK",
      code: "RK-101",
      price: "4,500",
      frontImage:
        "https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=800&q=80",
      backImage:
        "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&q=80",
      youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      createdAt: new Date().toISOString(),
    },
    {
      id: "demo-2",
      name: "پیراهن و تنبان دیزاین جدید RK",
      code: "RK-102",
      price: "2,800",
      frontImage:
        "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=800&q=80",
      backImage:
        "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=800&q=80",
      youtubeUrl: "",
      createdAt: new Date().toISOString(),
    },
  ],
  videos: [
    {
      id: "vid-1",
      title: "معرفی کالکشن جدید برند لباس RK",
      youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      createdAt: new Date().toISOString(),
    },
  ],
};

export async function ensureDirs() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

export async function readStore(): Promise<StoreData> {
  await ensureDirs();
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw) as StoreData;
  } catch {
    await fs.writeFile(DATA_FILE, JSON.stringify(DEFAULT_DATA, null, 2), "utf-8");
    return DEFAULT_DATA;
  }
}

export async function writeStore(data: StoreData): Promise<void> {
  await ensureDirs();
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
}

export function isAuthorized(req: Request): boolean {
  const pass = req.headers.get("x-admin-password");
  return pass === ADMIN_PASSWORD;
}