import { TeamFlag } from "./TeamFlag";
import type { GenderCategory, MatchListItem } from "../types";

interface Props {
  matches: MatchListItem[];
  activeMatchId: string;
  filter: "all" | GenderCategory;
  onFilterChange: (next: "all" | GenderCategory) => void;
  onSelectMatch: (matchId: string) => void;
}

export function MatchSelector({
  matches,
  activeMatchId,
  filter,
  onFilterChange,
  onSelectMatch
}: Props) {
  if (matches.length === 0) return null;

  const visible =
    filter === "all" ? matches : matches.filter((m) => m.category === filter);

  return (
    <section aria-label="International matches" className="mb-4 space-y-2.5">
      {/* Men / Women filter pills */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 rounded-xl bg-stadium-900 p-1 ring-1 ring-slate-800/80">
          {(
            [
              { key: "all", label: `All (${matches.length})` },
              { key: "men", label: "Men's" },
              { key: "women", label: "Women's" }
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => onFilterChange(item.key)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                filter === item.key
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className="text-[11px] text-slate-500">
          International T20I Match Centre
        </span>
      </div>

      {/* Horizontal match cards */}
      <div className="flex gap-2.5 overflow-x-auto pb-1">
        {visible.map((m) => {
          const isActive = m.id === activeMatchId;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectMatch(m.id)}
              className={`min-w-[210px] shrink-0 rounded-xl border p-3 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:min-w-[230px] ${
                isActive
                  ? "border-emerald-500/60 bg-gradient-to-br from-emerald-500/15 to-stadium-900 shadow-md shadow-emerald-950/30"
                  : "border-slate-800 bg-stadium-900/80 hover:border-slate-700 hover:bg-stadium-850"
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[10px]">
                <span
                  className={`rounded px-1.5 py-0.5 font-bold uppercase tracking-wider ${
                    m.category === "women"
                      ? "bg-fuchsia-500/15 text-fuchsia-300 ring-1 ring-fuchsia-500/30"
                      : "bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/30"
                  }`}
                >
                  {m.category === "women" ? "Women's T20I" : "Men's T20I"}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse-dot" />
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
