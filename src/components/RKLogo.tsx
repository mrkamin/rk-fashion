export default function RKLogo({ size = 44 }: { size?: number }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_0_12px_rgba(212,175,55,0.45)]"
      >
        <defs>
          <linearGradient id="rkGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F9E29C" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#996515" />
          </linearGradient>
        </defs>
        <polygon
          points="50,4 94,27 94,73 50,96 6,73 6,27"
          stroke="url(#rkGold)"
          strokeWidth="3.5"
          fill="#0d0d10"
        />
        <polygon
          points="50,12 86,31 86,69 50,88 14,69 14,31"
          stroke="url(#rkGold)"
          strokeWidth="1"
          strokeOpacity="0.45"
          fill="none"
        />
        <text
          x="50"
          y="62"
          textAnchor="middle"
          fill="url(#rkGold)"
          fontSize="36"
          fontWeight="800"
          letterSpacing="2"
          fontFamily="Georgia, serif"
        >
          RK
        </text>
      </svg>
      <div className="flex flex-col leading-tight">
        <span className="text-xl font-black tracking-widest text-[#E5C158]">
          RK BRAND
        </span>
        <span className="text-[11px] text-zinc-400 tracking-wide">
          استایل و پوشاک لوکس
        </span>
      </div>
    </div>
  );
}