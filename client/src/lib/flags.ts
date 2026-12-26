export const TEAM_FLAGS: Record<string, string> = {
  IND: "🇮🇳",
  "IND-W": "🇮🇳",
  AUS: "🇦🇺",
  "AUS-W": "🇦🇺",
  ENG: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
  "ENG-W": "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
  SA: "🇿🇦",
  "SA-W": "🇿🇦",
  NZ: "🇳🇿",
  "NZ-W": "🇳🇿"
};

export const TEAM_COLORS: Record<string, { bar: string; text: string }> = {
  IND: { bar: "bg-sky-500", text: "text-sky-300" },
  "IND-W": { bar: "bg-sky-500", text: "text-sky-300" },
  AUS: { bar: "bg-amber-400", text: "text-amber-300" },
  "AUS-W": { bar: "bg-amber-400", text: "text-amber-300" },
  ENG: { bar: "bg-rose-500", text: "text-rose-300" },
  "ENG-W": { bar: "bg-rose-500", text: "text-rose-300" },
  SA: { bar: "bg-emerald-500", text: "text-emerald-300" },
  "SA-W": { bar: "bg-emerald-500", text: "text-emerald-300" },
  NZ: { bar: "bg-slate-200", text: "text-slate-200" },
  "NZ-W": { bar: "bg-slate-200", text: "text-slate-200" }
};

export function getTeamFlag(shortName: string): string {
  return TEAM_FLAGS[shortName] || "🏏";
}

export function getTeamColor(shortName: string): { bar: string; text: string } {
  return TEAM_COLORS[shortName] || { bar: "bg-emerald-500", text: "text-emerald-300" };
}
