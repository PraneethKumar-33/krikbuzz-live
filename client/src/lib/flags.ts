export const TEAM_FLAGS: Record<string, string> = {
  IND: "IND",
  "IND-W": "IND",
  AUS: "AUS",
  "AUS-W": "AUS",
  ENG: "ENG",
  "ENG-W": "ENG",
  SA: "SA",
  "SA-W": "SA",
  NZ: "NZ",
  "NZ-W": "NZ"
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
  "NZ-W": { bar: "bg-slate-200", text: "text-slate-200" },
  MI: { bar: "bg-sky-500", text: "text-sky-300" },
  CSK: { bar: "bg-yellow-400", text: "text-yellow-300" },
  RCB: { bar: "bg-red-500", text: "text-red-300" },
  KKR: { bar: "bg-purple-500", text: "text-purple-300" },
  SIX: { bar: "bg-pink-500", text: "text-pink-300" },
  SCO: { bar: "bg-orange-500", text: "text-orange-300" },
  MICT: { bar: "bg-sky-500", text: "text-sky-300" },
  SEC: { bar: "bg-orange-500", text: "text-orange-300" }
};

export function getTeamFlag(shortName: string): string {
  return TEAM_FLAGS[shortName] || shortName;
}

export function getTeamColor(shortName: string): { bar: string; text: string } {
  return TEAM_COLORS[shortName] || { bar: "bg-emerald-500", text: "text-emerald-300" };
}
