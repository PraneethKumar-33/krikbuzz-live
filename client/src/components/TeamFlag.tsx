interface Props {
  shortName: string;
  size?: "sm" | "md" | "lg";
}

/**
 * Crisp inline SVG flags so team badges render identically in full color
 * across Windows, Linux, macOS, Android, and iOS (no broken Unicode flag glyphs).
 */
export function TeamFlag({ shortName, size = "sm" }: Props) {
  const code = shortName.replace(/-W$/i, "").toUpperCase();
  const dims =
    size === "lg"
      ? "h-5 w-7 rounded-[4px]"
      : size === "md"
        ? "h-4 w-6 rounded-[3px]"
        : "h-3.5 w-5 rounded-[2px]";

  const baseClass = `inline-block shrink-0 overflow-hidden ring-1 ring-white/15 align-middle ${dims}`;

  if (code === "IND") {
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

  if (code === "AUS") {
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

  if (code === "ENG") {
    return (
      <svg viewBox="0 0 30 20" className={baseClass} aria-hidden="true">
        <rect width="30" height="20" fill="#FFFFFF" />
        <rect x="13" y="0" width="4" height="20" fill="#CF142B" />
        <rect x="0" y="8" width="30" height="4" fill="#CF142B" />
      </svg>
    );
  }

  if (code === "SA") {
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

  if (code === "NZ") {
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

  return (
    <span className="inline-flex h-3.5 w-5 items-center justify-center rounded-[2px] bg-slate-700 text-[8px] font-bold text-white">
      {code.slice(0, 2)}
    </span>
  );
}
