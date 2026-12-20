// Logo IvoireTech : pastille « iT » (anneau dégradé bleu → vert) + nom.
export function LogoMark({ size = 32, id = "it" }: { size?: number; id?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-ring`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2fa7ff" />
          <stop offset=".5" stopColor="#24bbc0" />
          <stop offset="1" stopColor="#17ab67" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="47" fill={`url(#${id}-ring)`} />
      <circle cx="50" cy="50" r="42" fill="#0b1f3a" />
      <circle cx="35" cy="30" r="6.5" fill="#2fa7ff" />
      <rect x="29" y="41" width="12" height="31" rx="3" fill="#fff" />
      <rect x="46" y="25" width="34" height="11" rx="3" fill="#fff" />
      <rect x="57" y="25" width="12" height="47" rx="3" fill="#fff" />
    </svg>
  );
}

export function Logo({ dark = false, size = 32 }: { dark?: boolean; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2 text-lg font-extrabold tracking-tight">
      <LogoMark size={size} id={dark ? "itd" : "itl"} />
      <span className="leading-none">
        <span className={dark ? "text-white" : "text-[#0b1f3a]"}>IVOIRE</span>
        <span className="text-brand-gradient">TECH</span>
      </span>
    </span>
  );
}
