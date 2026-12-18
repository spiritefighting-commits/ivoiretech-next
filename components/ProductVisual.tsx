import type { Kind } from "@/lib/catalogue";

// Dessin simple en attendant les vraies photos produits (à remplacer par next/image).
export function ProductVisual({ kind, tone, className = "" }: { kind: Kind; tone: string; className?: string }) {
  const screen = "#0b0b0d";
  const body = (() => {
    switch (kind) {
      case "phone":
        return <><rect x="70" y="20" width="60" height="120" rx="12" fill={tone} /><rect x="74" y="24" width="52" height="112" rx="9" fill={screen} /><rect x="91" y="28" width="18" height="4" rx="2" fill={tone} /></>;
      case "tablet":
        return <><rect x="45" y="25" width="110" height="110" rx="10" fill={tone} /><rect x="50" y="30" width="100" height="100" rx="6" fill={screen} /></>;
      case "laptop":
        return <><rect x="40" y="35" width="120" height="78" rx="6" fill={tone} /><rect x="45" y="40" width="110" height="68" rx="2" fill={screen} /><path d="M25 116h150l-8 10H33Z" fill={tone} /></>;
      case "tv":
        return <><rect x="25" y="30" width="150" height="88" rx="4" fill={tone} /><rect x="29" y="34" width="142" height="80" fill={screen} /><path d="M85 118h30l6 14H79Z" fill={tone} /></>;
      case "watch":
        return <><rect x="85" y="15" width="30" height="130" rx="10" fill={tone} opacity=".55" /><rect x="72" y="45" width="56" height="68" rx="16" fill={tone} /><rect x="77" y="50" width="46" height="58" rx="12" fill={screen} /></>;
      case "buds":
        return <><rect x="62" y="70" width="76" height="56" rx="24" fill="#fff" stroke={tone} strokeWidth="3" /><circle cx="84" cy="58" r="14" fill={tone} /><circle cx="116" cy="58" r="14" fill={tone} /></>;
      case "printer":
        return <><rect x="40" y="60" width="120" height="60" rx="8" fill={tone} /><rect x="60" y="35" width="80" height="30" fill="#fff" stroke={tone} strokeWidth="3" /><rect x="60" y="110" width="80" height="22" fill="#fff" stroke={tone} strokeWidth="3" /></>;
      case "router":
        return <><rect x="40" y="90" width="120" height="30" rx="8" fill={tone} /><path d="M60 90V40M100 90V30M140 90V40" stroke={tone} strokeWidth="5" strokeLinecap="round" /><circle cx="70" cy="105" r="3" fill="#9fe3c2" /><circle cx="82" cy="105" r="3" fill="#9fe3c2" /></>;
      default:
        return <><rect x="60" y="40" width="80" height="80" rx="18" fill={tone} /><circle cx="100" cy="80" r="18" fill="#fff" opacity=".85" /></>;
    }
  })();
  return (
    <svg viewBox="0 0 200 160" className={className} role="img" aria-label="Illustration en attendant la photo">
      <g>{body}</g>
    </svg>
  );
}
