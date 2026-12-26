import type { MatchFormat, MatchListItem } from "../types";
import { TeamFlag } from "./TeamFlag";

export type MatchFilterKey = "all" | MatchFormat | "women";

interface Props {
  matches: MatchListItem[];
  activeMatchId: string;
  filter: MatchFilterKey;
  onFilterChange: (next: MatchFilterKey) => void;
  onSelectMatch: (matchId: string) => void;
}

const FORMAT_BADGE: Record<MatchFormat, { label: string; cls: string }> = {
  t20i: { label: "T20I", cls: "bg-sky-500/15 text-sky-300 ring-sky-500/30" },
  odi: { label: "ODI", cls: "bg-indigo-500/15 text-indigo-300 ring-indigo-500/30" },
  test: { label: "TEST · WTC", cls: "bg-amber-500/15 text-amber-300 ring-amber-500/30" },
  ipl: { label: "IPL", cls: "bg-blue-500/15 text-blue-300 ring-blue-500/30" },
  bbl: { label: "BBL", cls: "bg-pink-500/15 text-pink-300 ring-pink-500/30" },
  sa20: { label: "SA20", cls: "bg-orange-500/15 text-orange-300 ring-orange-500/30" }
};

export function MatchSelector({
  matches,
  activeMatchId,
  filter,
  onFilterChange,
  onSelectMatch
}: Props) {
  if (matches.length === 0) return null;

  const visible =
    filter === "all"
      ? matches
      : filter === "women"
        ? matches.filter((m) => m.category === "women")
        : matches.filter((m) => (m.format || "t20i") === filter);

  const filters: Array<{ key: MatchFilterKey; label: string }> = [
    { key: "all", label: `All (${matches.length})` },
    { key: "t20i", label: "T20I" },
    { key: "odi", label: "ODI" },
    { key: "test", label: "Test" },
    { key: "ipl", label: "IPL" },
    { key: "bbl", label: "BBL" },
    { key: "sa20", label: "SA20" },
    { key: "women", label: "Women's" }
  ];

  return (
    <section aria-label="All live matches by format and league" className="mb-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-[#18202A] p-1 ring-1 ring-white/10">
          {filters.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => onFilterChange(item.key)}
              className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] ${
                filter === item.key
                  ? "bg-[#0057FF] text-white shadow-sm shadow-[#0057FF]/30"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className="hidden text-[11px] text-slate-500 sm:inline">
          International &amp; Franchise Match Centre
        </span>
      </div>

      {/* Horizontal match cards */}
      <div className="flex gap-2.5 overflow-x-auto pb-1">
        {visible.map((m) => {
          const isActive = m.id === activeMatchId;
          const badge = FORMAT_BADGE[m.format || "t20i"] || FORMAT_BADGE.t20i;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectMatch(m.id)}
              className={`min-w-[220px] shrink-0 rounded-xl border p-3 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] sm:min-w-[235px] ${
                isActive
                  ? "border-[#00A260] bg-[#18202A] shadow-md shadow-[#00A260]/20 ring-1 ring-[#00A260]/40"
                  : "border-white/10 bg-[#18202A]/85 hover:border-white/20 hover:bg-[#1E2733]"
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[10px]">
                <div className="flex items-center gap-1">
                  <span
                    className={`rounded px-1.5 py-0.5 font-bold uppercase tracking-wider ring-1 ${badge.cls}`}
                  >
                    {badge.label}
                  </span>
                  {m.category === "women" && (
                    <span className="rounded bg-fuchsia-500/15 px-1.5 py-0.5 font-bold text-fuchsia-300 ring-1 ring-fuchsia-500/30">
                      W
                    </span>
                  )}
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                    m.status === "live"
                      ? "bg-[#FF3B30]/15 text-[#FF3B30]"
                      : "bg-[#00A260]/15 text-[#00A260]"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full animate-pulse-dot ${
                      m.status === "live" ? "bg-[#FF3B30]" : "bg-[#00A260]"
                    }`}
                  />
                  {m.status === "toss"
                    ? "TOSS"
                    : m.status === "team_declaration"
                      ? "XI"
                      : m.status === "innings_break"
                        ? "BREAK"
                        : m.status === "completed"
                          ? "FINAL"
                          : "LIVE"}
                </span>
              </div>

              <div className="mt-2 flex items-center justify-between gap-2 text-xs font-bold text-white">
                <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                  <TeamFlag shortName={m.teamAShort} size="sm" />
                  <span>{m.teamAShort}</span>
                  <span className="font-normal text-slate-500">vs</span>
                  <TeamFlag shortName={m.teamBShort} size="sm" />
                  <span>{m.teamBShort}</span>
                </span>
                <span className="tabular text-emerald-300">
                  {m.scorecard.runs}/{m.scorecard.wickets}
                </span>
              </div>

              <div className="mt-1 flex items-center justify-between text-[10px] text-slate-400">
                <span className="truncate">{m.scorecard.battingTeam}</span>
                <span className="tabular shrink-0">{m.scorecard.overs} ov</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
