"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  MessageCircle,
  
  Search,
  RotateCw,
  X,
  Sparkles,
  ShieldCheck,
  Tag,
  Lock,
} from "lucide-react";
import RKLogo from "./RKLogo";
import { getYouTubeId } from "../lib/youtube";
import type { Product, StoreData } from "../lib/db";

function ProductCard({
  product,
  whatsappNumber,
  onPreview,
}: {
  product: Product;
  whatsappNumber: string;
  onPreview: (p: Product) => void;
}) {
  const [showBack, setShowBack] = useState(false);

  const whatsappMessage = encodeURIComponent(
    `سلام برند RK! 👋\nمن میخواهم این لباس را سفارش دهم:\n📌 نام لباس: ${product.name}\n🔖 کود نمبر: ${product.code}\n💰 نرخ: ${product.price} افغانی`
  );
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  return (
    <div className="group bg-zinc-900/70 border border-zinc-800 hover:border-[#D4AF37]/60 rounded-2xl overflow-hidden transition-all duration-300 flex flex-col shadow-xl">
      {/* بخش تصاویر رخ و عقب */}
      <div
        className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-950 cursor-pointer"
        onMouseEnter={() => setShowBack(true)}
        onMouseLeave={() => setShowBack(false)}
        onClick={() => onPreview(product)}
      >
        <img
          src={showBack ? product.backImage : product.frontImage}
          alt={`${product.name} - ${showBack ? "عقب" : "رخ"}`}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* بج نمایش رخ یا عقب */}
        <div className="absolute top-3 right-3 bg-black/75 backdrop-blur-md text-xs font-semibold px-3 py-1.5 rounded-full border border-[#D4AF37]/40 text-[#E5C158]">
          {showBack ? "نمای عقب لباس" : "نمای رخ لباس"}
        </div>

        {/* دکمه تغییر بین رخ و عقب (مخصوص موبایل و دسکتاپ) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setShowBack((prev) => !prev);
          }}
          className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-black/80 hover:bg-[#D4AF37] hover:text-black text-white text-xs font-medium px-3 py-2 rounded-full border border-zinc-700 transition"
        >
          <RotateCw className="w-3.5 h-3.5" />
          {showBack ? "مشاهده رخ" : "مشاهده عقب"}
        </button>

        {/* تصاویر بندانگشتی کوچک برای انتخاب سریع */}
        <div
          className="absolute bottom-3 right-3 flex gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setShowBack(false)}
            className={`w-9 h-11 rounded-md overflow-hidden border-2 transition ${
              !showBack ? "border-[#D4AF37]" : "border-white/30 opacity-70"
            }`}
            title="تصویر رخ"
          >
            <img
              src={product.frontImage}
              alt="رخ"
              className="w-full h-full object-cover"
            />
          </button>
          <button
            type="button"
            onClick={() => setShowBack(true)}
            className={`w-9 h-11 rounded-md overflow-hidden border-2 transition ${
              showBack ? "border-[#D4AF37]" : "border-white/30 opacity-70"
            }`}
            title="تصویر عقب"
          >
            <img
              src={product.backImage}
              alt="عقب"
              className="w-full h-full object-cover"
            />
          </button>
        </div>
      </div>

      {/* مشخصات لباس */}
      <div className="p-5 flex flex-col flex-1 justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1 text-xs font-mono bg-zinc-800 text-[#E5C158] px-2.5 py-1 rounded-md border border-zinc-700">
              <Tag className="w-3 h-3" />
              کود: {product.code}
            </span>
            <span className="text-lg font-black text-white">
              {product.price}{" "}
              <span className="text-xs font-normal text-[#E5C158]">افغانی</span>
            </span>
          </div>
          <h3 className="text-base font-bold text-zinc-100 leading-snug">
            {product.name}
          </h3>
        </div>

        {/* دکمه‌های واتس‌اپ و یوتیوب */}
        <div className="flex flex-col gap-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-4 rounded-xl transition shadow-lg shadow-emerald-950/50 text-sm"
          >
            <MessageCircle className="w-4 h-4" />
            سفارش در واتس‌اپ
          </a>

          {product.youtubeUrl && (
            <a
              href={product.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 bg-zinc-800 hover:bg-red-600/90 text-zinc-200 hover:text-white font-medium py-2 px-4 rounded-xl transition text-xs border border-zinc-700 hover:border-red-500"
            >
              
              مشاهده ویدیوی این لباس در یوتیوب
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export default function StoreFront() {
  const [data, setData] = useState<StoreData | null>(null);
  const [search, setSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    fetch("/api/store")
      .then((res) => res.json())
      .then((json) => setData(json))
      .catch(console.error);
  }, []);

  const filteredProducts =
    data?.products.filter(
      (p) =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.code.toLowerCase().includes(search.toLowerCase())
    ) || [];

  const whatsappDirect = data?.settings.whatsappNumber
    ? `https://wa.me/${data.settings.whatsappNumber}`
    : "#";

  return (
    <div className="min-h-screen flex flex-col bg-[#09090b] text-zinc-100">
      {/* هدر و منو */}
      <header className="sticky top-0 z-40 bg-[#09090b]/85 backdrop-blur-xl border-b border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          <Link href="/">
            <RKLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-300">
            <a href="#collection" className="hover:text-[#E5C158] transition">
              کالکشن لباس‌ها
            </a>
            <a href="#videos" className="hover:text-[#E5C158] transition">
              ویدیوهای یوتیوب
            </a>
            <a href="#contact" className="hover:text-[#E5C158] transition">
              ارتباط با ما
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={whatsappDirect}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-2 bg-[#D4AF37] hover:bg-[#E5C158] text-black font-bold text-xs px-4 py-2.5 rounded-full transition"
            >
              <MessageCircle className="w-4 h-4" />
              واتس‌اپ ما
            </a>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800 px-3 py-2.5 rounded-full transition"
              title="ورود به پنل مدیریت"
            >
              <Lock className="w-3.5 h-3.5 text-[#D4AF37]" />
              پنل مدیریت
            </Link>
          </div>
        </div>
      </header>

      {/* بخش هیرو (معرفی برند RK) */}
      <section className="relative overflow-hidden border-b border-zinc-900">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(212,175,55,0.16),_transparent_55%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 md:py-28 relative text-center">
          <div className="inline-flex items-center gap-2 bg-zinc-900/90 border border-[#D4AF37]/40 text-[#E5C158] text-xs font-semibold px-4 py-2 rounded-full mb-6">
            <Sparkles className="w-4 h-4" />
            برند اختصاصی پوشاک لوکس در افغانستان
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight mb-6 leading-tight">
            زیبایی و اصالت با برند{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-l from-[#F9E29C] via-[#D4AF37] to-[#B8860B]">
              RK
            </span>
          </h1>
          <p className="max-w-2xl mx-auto text-zinc-400 text-base sm:text-lg leading-relaxed mb-10">
            جدیدترین طرح‌های لباس را با نمایش کامل رخ و عقب، کود نمبر و قیمت دقیق
            ببینید و به سادگی تنها با یک کلیک از طریق واتس‌اپ سفارش دهید.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="#collection"
              className="bg-gradient-to-l from-[#D4AF37] to-[#E5C158] text-black font-extrabold px-8 py-3.5 rounded-xl hover:opacity-90 transition shadow-lg shadow-[#D4AF37]/20"
            >
              مشاهده لباس‌ها
            </a>
            <a
              href="#videos"
              className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white font-semibold px-7 py-3.5 rounded-xl transition"
            >
              
              تماشای ویدیوهای یوتیوب
            </a>
          </div>
        </div>
      </section>

      {/* بخش کالکشن لباس‌ها */}
      <section id="collection" className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-2">
              کالکشن لباس‌های <span className="text-[#D4AF37]">RK</span>
            </h2>
            <p className="text-sm text-zinc-400">
              برای دیدن نمای عقب لباس، ماوس را روی عکس ببرید یا روی دکمه «مشاهده
              عقب» کلیک کنید.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-zinc-500 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو بر اساس نام یا کود نمبر..."
              className="w-full bg-zinc-900 border border-zinc-800 focus:border-[#D4AF37] rounded-xl pr-10 pl-4 py-2.5 text-sm text-white outline-none transition"
            />
          </div>
        </div>

        {!data ? (
          <div className="text-center py-20 text-zinc-500">
            در حال بارگذاری محصولات RK...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-zinc-900/40 rounded-2xl border border-zinc-800 text-zinc-400">
            هیچ لباسی یافت نشد.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                whatsappNumber={data.settings.whatsappNumber}
                onPreview={setSelectedProduct}
              />
            ))}
          </div>
        )}
      </section>

      {/* بخش جداگانه ویدیوهای یوتیوب */}
      <section
        id="videos"
        className="w-full bg-zinc-950 border-y border-zinc-900 py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
            <div>
              <div className="inline-flex items-center gap-2 text-red-500 text-xs font-bold mb-2">
                
                کانال رسمی یوتیوب RK
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                ویدیوهای معرفی لباس‌ها در یوتیوب
              </h2>
            </div>

            {data?.settings.youtubeChannelUrl && (
              <a
                href={data.settings.youtubeChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white text-xs font-bold px-5 py-3 rounded-xl transition self-start"
              >
                
                مشاهده کانال یوتیوب
              </a>
            )}
          </div>

          {!data || data.videos.length === 0 ? (
            <div className="text-center py-12 text-zinc-500 bg-zinc-900/30 rounded-2xl border border-zinc-800">
              هنوز ویدیویی اضافه نشده است.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.videos.map((video) => {
                const videoId = getYouTubeId(video.youtubeUrl);
                return (
                  <div
                    key={video.id}
                    className="bg-zinc-900/80 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col"
                  >
                    <div className="aspect-video bg-black">
                      {videoId ? (
                        <iframe
                          src={`https://www.youtube.com/embed/${videoId}`}
                          title={video.title}
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-zinc-500 text-sm">
                          لینک ویدیو معتبر نیست
                        </div>
                      )}
                    </div>
                    <div className="p-4 flex items-center justify-between gap-3">
                      <h3 className="font-bold text-sm text-zinc-100">
                        {video.title}
                      </h3>
                      <a
                        href={video.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-red-400 hover:text-red-300 shrink-0"
                      >
                        باز کردن در یوتیوب ↗
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* فوتر و اطلاعات تماس */}
      <footer id="contact" className="bg-[#070709] py-14 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-10 items-center">
          <div>
            <RKLogo />
            <p className="text-xs text-zinc-400 mt-4 leading-relaxed">
              برند لباس RK — ارائه‌دهنده شیک‌ترین و باکیفیت‌ترین پوشاک در
              افغانستان.
            </p>
          </div>

          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5">
            <div className="flex items-center gap-2 text-[#E5C158] font-bold text-sm mb-2">
              <ShieldCheck className="w-4 h-4" />
              نحوه خرید و پرداخت
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              در حال حاضر سفارشات به صورت مستقیم از طریق واتس‌اپ ثبت می‌شوند.
              سیستم پرداخت بانکی آنلاین به زودی به ویب‌سایت اضافه خواهد شد.
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-3">
            <span className="text-xs text-zinc-400">
              برای سفارش و معلومات بیشتر:
            </span>
            <a
              href={whatsappDirect}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-3 rounded-xl transition text-sm"
            >
              <MessageCircle className="w-4 h-4" />
              تماس در واتس‌اپ (+{data?.settings.whatsappNumber || "..."})
            </a>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-10 pt-6 border-t border-zinc-900 text-center text-xs text-zinc-500">
          © {new Date().getFullYear()} تمامی حقوق برای برند لباس RK محفوظ است.
        </div>
      </footer>

      {/* مودال نمایش بزرگ هر دو عکس (رخ و عقب کنار هم) */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="bg-zinc-900 border border-zinc-700 rounded-2xl max-w-4xl w-full p-5 sm:p-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-white">
                  {selectedProduct.name}
                </h3>
                <p className="text-xs text-[#E5C158]">
                  کود نمبر: {selectedProduct.code} | قیمت:{" "}
                  {selectedProduct.price} افغانی
                </p>
              </div>
              <button
                onClick={() => setSelectedProduct(null)}
                className="p-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-zinc-400 mb-2 font-semibold">
                  تصویر رخ لباس
                </p>
                <img
                  src={selectedProduct.frontImage}
                  alt="رخ"
                  className="w-full rounded-xl object-cover aspect-[3/4] border border-zinc-800"
                />
              </div>
              <div>
                <p className="text-xs text-zinc-400 mb-2 font-semibold">
                  تصویر عقب لباس
                </p>
                <img
                  src={selectedProduct.backImage}
                  alt="عقب"
                  className="w-full rounded-xl object-cover aspect-[3/4] border border-zinc-800"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}