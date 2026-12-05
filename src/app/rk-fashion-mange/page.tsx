"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Upload,
  Trash2,
 
  Settings,
  Shirt,
  ArrowRight,
  Lock,
  CheckCircle2,
} from "lucide-react";
import RKLogo from "../../components/RKLogo";
import type { StoreData } from "../../lib/db";

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState<"products" | "videos" | "settings">("products");
  const [store, setStore] = useState<StoreData | null>(null);
  const [message, setMessage] = useState("");

  // فرم محصول جدید
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [price, setPrice] = useState("");
  const [productYoutube, setProductYoutube] = useState("");
  const [frontImage, setFrontImage] = useState<File | null>(null);
  const [backImage, setBackImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  // فرم ویدیوی جدید
  const [vidTitle, setVidTitle] = useState("");
  const [vidUrl, setVidUrl] = useState("");

  // فرم تنظیمات
  const [whatsapp, setWhatsapp] = useState("");
  const [channelUrl, setChannelUrl] = useState("");

  const fetchStore = async () => {
    const res = await fetch("/api/store");
    const data: StoreData = await res.json();
    setStore(data);
    setWhatsapp(data.settings.whatsappNumber);
    setChannelUrl(data.settings.youtubeChannelUrl);
  };

  useEffect(() => {
    const saved = sessionStorage.getItem("rk_admin_pass");
    if (saved) {
      setPassword(saved);
      setLoggedIn(true);
      fetchStore();
    }
  }, []);

  const showToast = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(""), 3500);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      sessionStorage.setItem("rk_admin_pass", password);
      setLoggedIn(true);
      fetchStore();
    } else {
      setAuthError("رمز عبور اشتباه است! (رمز پیش‌فرض: rk2026)");
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!frontImage || !backImage) {
      alert("لطفاً هر دو تصویر (رخ و عقب) لباس را انتخاب کنید.");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("name", name);
    formData.append("code", code);
    formData.append("price", price);
    formData.append("youtubeUrl", productYoutube);
    formData.append("frontImage", frontImage);
    formData.append("backImage", backImage);

    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "x-admin-password": password },
      body: formData,
    });

    setLoading(false);
    if (res.ok) {
      setName("");
      setCode("");
      setPrice("");
      setProductYoutube("");
      setFrontImage(null);
      setBackImage(null);
      (document.getElementById("product-form") as HTMLFormElement)?.reset();
      fetchStore();
      showToast("لباس جدید با موفقیت در ویب‌سایت ثبت شد!");
    } else {
      alert("خطا در آپلود لباس.");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("آیا مطمئن هستید که این لباس حذف شود؟")) return;
    const res = await fetch(`/api/products?id=${id}`, {
      method: "DELETE",
      headers: { "x-admin-password": password },
    });
    if (res.ok) {
      fetchStore();
      showToast("لباس حذف شد.");
    }
  };

  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/videos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": password,
      },
      body: JSON.stringify({ title: vidTitle, youtubeUrl: vidUrl }),
    });
    if (res.ok) {
      setVidTitle("");
      setVidUrl("");
      fetchStore();
      showToast("ویدیوی یوتیوب اضافه شد!");
    }
  };

  const handleDeleteVideo = async (id: string) => {
    const res = await fetch(`/api/videos?id=${id}`, {
      method: "DELETE",
      headers: { "x-admin-password": password },
    });
    if (res.ok) {
      fetchStore();
      showToast("ویدیو حذف شد.");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": password,
      },
      body: JSON.stringify({
        whatsappNumber: whatsapp,
        youtubeChannelUrl: channelUrl,
      }),
    });
    if (res.ok) {
      fetchStore();
      showToast("تنظیمات واتس‌اپ و یوتیوب ذخیره شد!");
    }
  };

  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-8 flex flex-col gap-5 shadow-2xl"
        >
          <div className="flex justify-center">
            <RKLogo />
          </div>
          <div className="text-center">
            <h1 className="text-xl font-bold text-white">ورود به پنل مدیریت</h1>
            <p className="text-xs text-zinc-400 mt-1">
              برای آپلود لباس‌ها و ویرایش سایت رمز عبور را وارد کنید
            </p>
          </div>

          <div className="relative">
            <Lock className="w-4 h-4 text-zinc-500 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="رمز عبور مدیریت..."
              className="w-full bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] rounded-xl pr-10 pl-4 py-3 text-sm text-white outline-none"
              required
            />
          </div>

          {authError && <p className="text-xs text-red-400">{authError}</p>}

          <button
            type="submit"
            className="w-full bg-[#D4AF37] hover:bg-[#E5C158] text-black font-bold py-3 rounded-xl transition"
          >
            ورود به پنل
          </button>

          <Link
            href="/"
            className="text-center text-xs text-zinc-400 hover:text-white"
          >
            ← بازگشت به صفحه اصلی فروشگاه
          </Link>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 pb-20">
      {/* نوار بالا */}
      <header className="bg-zinc-950 border-b border-zinc-800">
        <div className="max-w-6xl mx-auto px-4 h-20 flex items-center justify-between">
          <RKLogo size={38} />
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 px-4 py-2.5 rounded-xl transition"
            >
              <ArrowRight className="w-4 h-4" />
              مشاهده ویب‌سایت
            </Link>
            <button
              onClick={() => {
                sessionStorage.removeItem("rk_admin_pass");
                setLoggedIn(false);
              }}
              className="text-xs text-red-400 hover:text-red-300 px-3 py-2"
            >
              خروج
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 mt-8">
        {message && (
          <div className="mb-6 flex items-center gap-2 bg-emerald-950/80 border border-emerald-600 text-emerald-300 px-4 py-3 rounded-xl text-sm">
            <CheckCircle2 className="w-4 h-4" />
            {message}
          </div>
        )}

        {/* تب‌ها */}
        <div className="flex flex-wrap gap-3 mb-8">
          <button
            onClick={() => setTab("products")}
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition ${
              tab === "products"
                ? "bg-[#D4AF37] text-black"
                : "bg-zinc-900 text-zinc-300 border border-zinc-800"
            }`}
          >
            <Shirt className="w-4 h-4" />
            مدیریت لباس‌ها ({store?.products.length || 0})
          </button>

          <button
            onClick={() => setTab("videos")}
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition ${
              tab === "videos"
                ? "bg-[#D4AF37] text-black"
                : "bg-zinc-900 text-zinc-300 border border-zinc-800"
            }`}
          >
            
            ویدیوهای یوتیوب ({store?.videos.length || 0})
          </button>

          <button
            onClick={() => setTab("settings")}
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition ${
              tab === "settings"
                ? "bg-[#D4AF37] text-black"
                : "bg-zinc-900 text-zinc-300 border border-zinc-800"
            }`}
          >
            <Settings className="w-4 h-4" />
            تنظیمات واتس‌اپ
          </button>
        </div>

        {/* تب ۱: آپلود و مدیریت لباس‌ها */}
        {tab === "products" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              id="product-form"
              onSubmit={handleAddProduct}
              className="lg:col-span-5 bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 flex flex-col gap-4 h-fit"
            >
              <h2 className="text-lg font-bold text-[#E5C158] flex items-center gap-2">
                <Upload className="w-5 h-5" />
                آپلود لباس جدید
              </h2>

              <div>
                <label className="text-xs text-zinc-400 block mb-1">
                  نام لباس *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثلاً: دریشی کلاسیک سیاه RK"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#D4AF37]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    کود نمبر *
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="RK-105"
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#D4AF37]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    نرخ (به افغانی) *
                  </label>
                  <input
                    type="text"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="3,200"
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#D4AF37]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1">
                  تصویر رخ لباس (Front) *
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFrontImage(e.target.files?.[0] || null)}
                  className="w-full text-xs bg-zinc-950 border border-zinc-700 rounded-xl p-2.5 file:ml-3 file:bg-[#D4AF37] file:text-black file:font-bold file:border-0 file:rounded-lg file:px-3 file:py-1"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1">
                  تصویر عقب لباس (Back) *
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setBackImage(e.target.files?.[0] || null)}
                  className="w-full text-xs bg-zinc-950 border border-zinc-700 rounded-xl p-2.5 file:ml-3 file:bg-[#D4AF37] file:text-black file:font-bold file:border-0 file:rounded-lg file:px-3 file:py-1"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1">
                  لینک ویدیوی یوتیوب این لباس (اختیاری)
                </label>
                <input
                  type="url"
                  value={productYoutube}
                  onChange={(e) => setProductYoutube(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#D4AF37]"
                  dir="ltr"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#D4AF37] hover:bg-[#E5C158] disabled:opacity-50 text-black font-extrabold py-3 rounded-xl transition mt-2"
              >
                {loading ? "در حال آپلود..." : "ثبت و انتشار در ویب‌سایت"}
              </button>
            </form>

            {/* لیست محصولات ثبت‌شده */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              <h2 className="text-lg font-bold text-white">
                لباس‌های موجود در ویب‌سایت
              </h2>
              {store?.products.map((p) => (
                <div
                  key={p.id}
                  className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={p.frontImage}
                      alt={p.name}
                      className="w-14 h-16 rounded-lg object-cover border border-zinc-700"
                    />
                    <img
                      src={p.backImage}
                      alt={p.name}
                      className="w-14 h-16 rounded-lg object-cover border border-zinc-700"
                    />
                    <div>
                      <h3 className="font-bold text-sm">{p.name}</h3>
                      <p className="text-xs text-zinc-400 mt-1">
                        کود: <span className="text-[#E5C158]">{p.code}</span> |
                        قیمت: {p.price} افغانی
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteProduct(p.id)}
                    className="p-2.5 bg-red-950/60 hover:bg-red-600 text-red-400 hover:text-white rounded-xl transition"
                    title="حذف لباس"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* تب ۲: مدیریت ویدیوهای یوتیوب */}
        {tab === "videos" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleAddVideo}
              className="lg:col-span-5 bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 flex flex-col gap-4 h-fit"
            >
              <h2 className="text-lg font-bold text-red-400 flex items-center gap-2">
                
                اضافه کردن ویدیوی جدید یوتیوب
              </h2>

              <div>
                <label className="text-xs text-zinc-400 block mb-1">
                  عنوان ویدیو *
                </label>
                <input
                  type="text"
                  value={vidTitle}
                  onChange={(e) => setVidTitle(e.target.value)}
                  placeholder="مثلاً: معرفی کالکشن زمستانی RK"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#D4AF37]"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1">
                  لینک ویدیوی یوتیوب *
                </label>
                <input
                  type="url"
                  value={vidUrl}
                  onChange={(e) => setVidUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#D4AF37]"
                  dir="ltr"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl transition"
              >
                ثبت ویدیو در بخش یوتیوب
              </button>
            </form>

            <div className="lg:col-span-7 flex flex-col gap-3">
              <h2 className="text-lg font-bold text-white">ویدیوهای ثبت‌شده</h2>
              {store?.videos.map((v) => (
                <div
                  key={v.id}
                  className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-bold text-sm">{v.title}</h3>
                    <p className="text-xs text-zinc-400 mt-1" dir="ltr">
                      {v.youtubeUrl}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteVideo(v.id)}
                    className="p-2.5 bg-red-950/60 hover:bg-red-600 text-red-400 hover:text-white rounded-xl transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* تب ۳: تنظیمات شماره واتس‌اپ */}
        {tab === "settings" && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-xl bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 flex flex-col gap-4"
          >
            <h2 className="text-lg font-bold text-[#E5C158]">
              تنظیمات واتس‌اپ و کانال یوتیوب
            </h2>
            <div>
              <label className="text-xs text-zinc-400 block mb-1">
                شماره واتس‌اپ (با کود کشور افغانستان 93 و بدون علامت +)
              </label>
              <input
                type="text"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="93700123456"
                dir="ltr"
                className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#D4AF37]"
                required
              />
            </div>

            <div>
              <label className="text-xs text-zinc-400 block mb-1">
                لینک کانال یوتیوب برند RK
              </label>
              <input
                type="url"
                value={channelUrl}
                onChange={(e) => setChannelUrl(e.target.value)}
                placeholder="https://www.youtube.com/@RKBrand"
                dir="ltr"
                className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#D4AF37]"
              />
            </div>

            <button
              type="submit"
              className="bg-[#D4AF37] hover:bg-[#E5C158] text-black font-bold py-3 rounded-xl transition"
            >
              ذخیره تغییرات
            </button>
          </form>
        )}
      </main>
    </div>
  );
}