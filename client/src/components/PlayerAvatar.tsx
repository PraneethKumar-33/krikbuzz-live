import { getPlayerVisualSeed } from "../data/playerProfiles";

interface Props {
  name: string;
  teamShort: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

const JERSEY_PALETTE: Record<string, { primary: string; secondary: string; collar: string }> = {
  IND: { primary: "#0284c7", secondary: "#0369a1", collar: "#f97316" },
  "IND-W": { primary: "#0284c7", secondary: "#0369a1", collar: "#f97316" },
  AUS: { primary: "#eab308", secondary: "#ca8a04", collar: "#15803d" },
  "AUS-W": { primary: "#eab308", secondary: "#ca8a04", collar: "#15803d" },
  ENG: { primary: "#e11d48", secondary: "#9f1239", collar: "#1e3a8a" },
  "ENG-W": { primary: "#e11d48", secondary: "#9f1239", collar: "#1e3a8a" },
  SA: { primary: "#16a34a", secondary: "#15803d", collar: "#facc15" },
  "SA-W": { primary: "#16a34a", secondary: "#15803d", collar: "#facc15" },
  NZ: { primary: "#334155", secondary: "#0f172a", collar: "#cbd5e1" },
  "NZ-W": { primary: "#334155", secondary: "#0f172a", collar: "#cbd5e1" },
  PAK: { primary: "#15803d", secondary: "#064e3b", collar: "#bef264" },
  SL: { primary: "#1d4ed8", secondary: "#1e3a8a", collar: "#facc15" },
  WI: { primary: "#881337", secondary: "#4c0519", collar: "#facc15" },
  AFG: { primary: "#1d4ed8", secondary: "#0f172a", collar: "#ef4444" },
  BAN: { primary: "#047857", secondary: "#064e3b", collar: "#ef4444" },
  MI: { primary: "#0284c7", secondary: "#1e3a8a", collar: "#f59e0b" },
  CSK: { primary: "#facc15", secondary: "#ca8a04", collar: "#0284c7" },
  RCB: { primary: "#dc2626", secondary: "#450a0a", collar: "#f59e0b" },
  KKR: { primary: "#6d28d9", secondary: "#3b0764", collar: "#f59e0b" },
  SIX: { primary: "#db2777", secondary: "#831843", collar: "#f8fafc" },
  SCO: { primary: "#ea580c", secondary: "#7c2d12", collar: "#0f172a" },
  MICT: { primary: "#0369a1", secondary: "#0c4a6e", collar: "#fbbf24" },
  SEC: { primary: "#f97316", secondary: "#9a3412", collar: "#0f172a" }
};

/**
 * Zero-broken-link stylized athlete portrait in authentic international jersey colors.
 * Works identically offline in PWA, incognito browsers, and every OS.
 */
export function PlayerAvatar({ name, teamShort, size = "sm", className = "" }: Props) {
  const isWoman = teamShort.endsWith("-W");
  const jersey = JERSEY_PALETTE[teamShort] || JERSEY_PALETTE.IND;
  const seed = getPlayerVisualSeed(name);

  const dims =
    size === "lg"
      ? "h-20 w-20 ring-2 ring-white/20"
      : size === "md"
        ? "h-10 w-10 ring-1 ring-white/15"
        : size === "xs"
          ? "h-6 w-6 ring-1 ring-white/15"
          : "h-8 w-8 ring-1 ring-white/15";

  const gradId = `j-${teamShort}-${seed.jerseyNumber}`;

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-900 shadow-inner ${dims} ${className}`}
      title={name}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="h-full w-full">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={jersey.primary} />
            <stop offset="100%" stopColor={jersey.secondary} />
          </linearGradient>
        </defs>

        {/* Subtle stadium backdrop glow */}
        <rect width="64" height="64" fill="#0f172a" />
        <circle cx="32" cy="24" r="24" fill={jersey.primary} fillOpacity="0.22" />

        {/* Longer hair back layer for women's squad portraits */}
        {isWoman && (
          <ellipse cx="32" cy="29" rx="14.5" ry="16" fill={seed.hairColor} />
        )}

        {/* Jersey shoulders */}
        <path
          d="M8 66 C10 47, 21 43, 32 43 C43 43, 54 47, 56 66 Z"
          fill={`url(#${gradId})`}
        />
        {/* Collar V-trim */}
        <path
          d="M23 44 L32 54 L41 44"
          fill="none"
          stroke={jersey.collar}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />

        {/* Neck */}
        <rect x="27" y="34" width="10" height="12" rx="4" fill={seed.skinTone} />
        <rect x="27" y="34" width="10" height="5" rx="2" fill="#000" fillOpacity="0.12" />

        {/* Head */}
        <ellipse cx="32" cy="25" rx="11.5" ry="13" fill={seed.skinTone} />

        {/* Hair styles */}
        {isWoman ? (
          <path
            d="M20 24 C20 12, 44 12, 44 24 C40 18, 28 18, 20 24 Z"
            fill={seed.hairColor}
          />
        ) : seed.hairVariant === 0 ? (
          <path
            d="M20.5 23 C20 11, 44 11, 43.5 23 C39 17, 25 17, 20.5 23 Z"
            fill={seed.hairColor}
          />
        ) : seed.hairVariant === 1 ? (
          <path
            d="M20 22 C20 10, 44 9, 44 22 L42 18 L24 19 Z"
            fill={seed.hairColor}
          />
        ) : (
          <path
            d="M21 24 C20 13, 44 13, 43 24 C41 16, 23 16, 21 24 Z"
            fill={seed.hairColor}
          />
        )}

        {/* Facial features — crisp minimalist broadcast style */}
        <circle cx="27.8" cy="25.5" r="1.25" fill="#18181b" />
        <circle cx="36.2" cy="25.5" r="1.25" fill="#18181b" />
        <path
          d="M28.5 31 Q32 33.5 35.5 31"
          fill="none"
          stroke="#451a03"
          strokeOpacity="0.65"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Subtle cheek highlight */}
        <ellipse cx="24.5" cy="28" rx="2" ry="1" fill="#fff" fillOpacity="0.14" />
        <ellipse cx="39.5" cy="28" rx="2" ry="1" fill="#fff" fillOpacity="0.14" />

        {/* Subtle jersey number badge on larger portrait */}
        {size === "lg" && (
          <text
            x="32"
            y="60"
            textAnchor="middle"
            fill="#ffffff"
            fillOpacity="0.92"
            fontSize="8.5"
            fontWeight="800"
            fontFamily="JetBrains Mono, monospace"
          >
            #{seed.jerseyNumber}
          </text>
        )}
      </svg>
    </div>
  );
}
