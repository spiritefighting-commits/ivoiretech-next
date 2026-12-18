export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 text-lg font-bold tracking-tight">
      <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill={dark ? "#fff" : "#1d1d1f"} />
        <path d="M11 23V9M16 23V13h8M20 13v10" stroke={dark ? "#1d1d1f" : "#fff"} strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <circle cx="11" cy="9" r="2.4" fill="#0064e0" />
      </svg>
      IvoireTech
    </span>
  );
}
