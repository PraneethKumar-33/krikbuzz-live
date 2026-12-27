interface Props {
  shortName: string;
  size?: "sm" | "md" | "lg";
}

const FRANCHISE_CRESTS: Record<string, { bg: string; border: string; text: string; label: string }> = {
  MI: { bg: "bg-sky-600", border: "border-amber-400", text: "text-white", label: "MI" },
  CSK: { bg: "bg-yellow-400", border: "border-sky-600", text: "text-slate-950", label: "CSK" },
  RCB: { bg: "bg-red-600", border: "border-amber-300", text: "text-white", label: "RCB" },
  KKR: { bg: "bg-purple-700", border: "border-amber-400", text: "text-amber-200", label: "KKR" },
  SRH: { bg: "bg-orange-500", border: "border-slate-900", text: "text-slate-950", label: "SRH" },
  RR: { bg: "bg-pink-600", border: "border-sky-300", text: "text-white", label: "RR" },
  DC: { bg: "bg-blue-700", border: "border-red-500", text: "text-white", label: "DC" },
  PBKS: { bg: "bg-red-700", border: "border-slate-200", text: "text-white", label: "PBK" },
  GT: { bg: "bg-slate-800", border: "border-amber-400", text: "text-amber-200", label: "GT" },
  LSG: { bg: "bg-cyan-600", border: "border-orange-400", text: "text-white", label: "LSG" },
  SIX: { bg: "bg-pink-600", border: "border-white/70", text: "text-white", label: "SIX" },
  SCO: { bg: "bg-orange-600", border: "border-slate-900", text: "text-white", label: "SCO" },
  HEA: { bg: "bg-teal-500", border: "border-white/70", text: "text-slate-950", label: "HEA" },
  STA: { bg: "bg-emerald-500", border: "border-slate-900", text: "text-slate-950", label: "STA" },
  THU: { bg: "bg-lime-400", border: "border-slate-900", text: "text-slate-950", label: "THU" },
  HUR: { bg: "bg-purple-600", border: "border-white/70", text: "text-white", label: "HUR" },
  STR: { bg: "bg-blue-500", border: "border-white/70", text: "text-white", label: "STR" },
  REN: { bg: "bg-red-600", border: "border-slate-900", text: "text-white", label: "REN" },
  MICT: { bg: "bg-sky-600", border: "border-amber-300", text: "text-white", label: "MIC" },
  SEC: { bg: "bg-orange-500", border: "border-slate-900", text: "text-slate-950", label: "SEC" },
  PR: { bg: "bg-pink-600", border: "border-white/70", text: "text-white", label: "PR" },
  DSG: { bg: "bg-blue-600", border: "border-amber-300", text: "text-white", label: "DSG" },
  JSK: { bg: "bg-yellow-400", border: "border-blue-600", text: "text-slate-950", label: "JSK" },
  PC: { bg: "bg-indigo-600", border: "border-rose-400", text: "text-white", label: "PC" },
  UPW: { bg: "bg-purple-600", border: "border-amber-300", text: "text-amber-200", label: "UPW" },
  GG: { bg: "bg-amber-500", border: "border-slate-900", text: "text-slate-950", label: "GG" },
  DEC: { bg: "bg-slate-700", border: "border-sky-300", text: "text-white", label: "DEC" },
  RPS: { bg: "bg-fuchsia-700", border: "border-amber-300", text: "text-white", label: "RPS" }
};

/**
 * Crisp inline SVG country flags AND franchise league crests.
 * Renders identically in full color across Windows, macOS, Linux, Android, and iOS.
 */
export function TeamFlag({ shortName, size = "sm" }: Props) {
  const normalized = shortName.toUpperCase();
  const baseCode = normalized.replace(/-W$/i, "");

  const crest = FRANCHISE_CRESTS[baseCode];
  if (crest) {
    const cDims =
      size === "lg"
        ? "h-6 px-1.5 text-[10px]"
        : size === "md"
          ? "h-5 px-1.5 text-[9px]"
          : "h-4 px-1 text-[8px]";
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-md border font-black tracking-tight shadow-sm ${crest.bg} ${crest.border} ${crest.text} ${cDims}`}
        aria-hidden="true"
      >
        {crest.label}
      </span>
    );
  }

  const dims =
    size === "lg"
      ? "h-5 w-7 rounded-[4px]"
      : size === "md"
        ? "h-4 w-6 rounded-[3px]"
        : "h-3.5 w-5 rounded-[2px]";
  const baseClass = `inline-block shrink-0 overflow-hidden ring-1 ring-white/15 align-middle ${dims}`;

  if (baseCode === "IND") {
    return (
      <svg viewBox="0 0 30 20" className={baseClass} aria-hidden="true">
        <rect width="30" height="6.67" y="0" fill="#FF9933" />
        <rect width="30" height="6.67" y="6.67" fill="#FFFFFF" />
        <rect width="30" height="6.67" y="13.33" fill="#138808" />
        <circle cx="15" cy="10" r="2.4" fill="none" stroke="#000080" strokeWidth="0.7" />
        <circle cx="15" cy="10" r="0.6" fill="#000080" />
      </svg>
    );
  }

  if (baseCode === "AUS") {
    return (
      <svg viewBox="0 0 30 20" className={baseClass} aria-hidden="true">
        <rect width="30" height="20" fill="#00247D" />
        <path d="M0,0 L14,10 M14,0 L0,10" stroke="#FFFFFF" strokeWidth="2.2" />
        <path d="M0,0 L14,10 M14,0 L0,10" stroke="#CF142B" strokeWidth="1" />
        <path d="M7,0 V10 M0,5 H14" stroke="#FFFFFF" strokeWidth="3" />
        <path d="M7,0 V10 M0,5 H14" stroke="#CF142B" strokeWidth="1.6" />
        <circle cx="7" cy="15" r="1.7" fill="#FFFFFF" />
        <circle cx="23" cy="5.5" r="1.1" fill="#FFFFFF" />
        <circle cx="20.5" cy="10" r="1.1" fill="#FFFFFF" />
        <circle cx="25.5" cy="9.5" r="1" fill="#FFFFFF" />
        <circle cx="23" cy="15.5" r="1.3" fill="#FFFFFF" />
      </svg>
    );
  }

  if (baseCode === "ENG") {
    return (
      <svg viewBox="0 0 30 20" className={baseClass} aria-hidden="true">
        <rect width="30" height="20" fill="#FFFFFF" />
        <rect x="13" y="0" width="4" height="20" fill="#CF142B" />
        <rect x="0" y="8" width="30" height="4" fill="#CF142B" />
      </svg>
    );
  }

  if (baseCode === "SA") {
    return (
      <svg viewBox="0 0 30 20" className={baseClass} aria-hidden="true">
        <rect width="30" height="10" y="0" fill="#DE3831" />
        <rect width="30" height="10" y="10" fill="#002395" />
        <path d="M0,0 L13,10 L0,20" fill="none" stroke="#FFFFFF" strokeWidth="6" />
        <path d="M13,10 H30" stroke="#FFFFFF" strokeWidth="6" />
        <path d="M0,0 L13,10 L0,20" fill="none" stroke="#007A4D" strokeWidth="3.8" />
        <path d="M13,10 H30" stroke="#007A4D" strokeWidth="3.8" />
        <polygon points="0,3.5 8.5,10 0,16.5" fill="#FFB612" />
        <polygon points="0,5.5 6,10 0,14.5" fill="#000000" />
      </svg>
    );
  }

  if (baseCode === "NZ") {
    return (
      <svg viewBox="0 0 30 20" className={baseClass} aria-hidden="true">
        <rect width="30" height="20" fill="#00247D" />
        <path d="M0,0 L14,10 M14,0 L0,10" stroke="#FFFFFF" strokeWidth="2.2" />
        <path d="M0,0 L14,10 M14,0 L0,10" stroke="#CF142B" strokeWidth="1" />
        <path d="M7,0 V10 M0,5 H14" stroke="#FFFFFF" strokeWidth="3" />
        <path d="M7,0 V10 M0,5 H14" stroke="#CF142B" strokeWidth="1.6" />
        <circle cx="23" cy="5.5" r="1.2" fill="#CF142B" stroke="#FFFFFF" strokeWidth="0.4" />
        <circle cx="20.5" cy="10" r="1.2" fill="#CF142B" stroke="#FFFFFF" strokeWidth="0.4" />
        <circle cx="25.5" cy="9.5" r="1.1" fill="#CF142B" stroke="#FFFFFF" strokeWidth="0.4" />
        <circle cx="23" cy="15.5" r="1.4" fill="#CF142B" stroke="#FFFFFF" strokeWidth="0.4" />
      </svg>
    );
  }

  if (baseCode === "PAK") {
    return (
      <svg viewBox="0 0 30 20" className={baseClass} aria-hidden="true">
        <rect width="30" height="20" fill="#01411C" />
        <rect width="8" height="20" fill="#FFFFFF" />
        <circle cx="19" cy="10" r="5" fill="#FFFFFF" />
        <circle cx="20.5" cy="9" r="4.3" fill="#01411C" />
      </svg>
    );
  }

  if (baseCode === "SL") {
    return (
      <svg viewBox="0 0 30 20" className={baseClass} aria-hidden="true">
        <rect width="30" height="20" fill="#FFBE29" />
        <rect x="2" y="2" width="5" height="16" fill="#00534E" />
        <rect x="7" y="2" width="5" height="16" fill="#EB7400" />
        <rect x="13" y="2" width="15" height="16" fill="#8D153A" />
      </svg>
    );
  }

  if (baseCode === "WI") {
    return (
      <svg viewBox="0 0 30 20" className={baseClass} aria-hidden="true">
        <rect width="30" height="20" fill="#7B0041" />
        <circle cx="15" cy="10" r="4.5" fill="#FCD116" />
        <circle cx="15" cy="10" r="2.5" fill="#7B0041" />
      </svg>
    );
  }

  if (baseCode === "AFG") {
    return (
      <svg viewBox="0 0 30 20" className={baseClass} aria-hidden="true">
        <rect width="10" height="20" x="0" fill="#000000" />
        <rect width="10" height="20" x="10" fill="#D32011" />
        <rect width="10" height="20" x="20" fill="#007A36" />
      </svg>
    );
  }

  if (baseCode === "BAN") {
    return (
      <svg viewBox="0 0 30 20" className={baseClass} aria-hidden="true">
        <rect width="30" height="20" fill="#006A4E" />
        <circle cx="13.5" cy="10" r="5.5" fill="#F42A41" />
      </svg>
    );
  }

  return (
    <span className="inline-flex h-3.5 w-5 items-center justify-center rounded-[2px] bg-slate-700 text-[8px] font-bold text-white">
      {baseCode.slice(0, 2)}
    </span>
  );
}
