import { ChevronRight } from "lucide-react";
import type { MatchFormat, MatchListItem } from "../types";
import { TeamFlag } from "./TeamFlag";

export type MatchFilterKey = "all" | MatchFormat | "women";

interface Props {
  matches: MatchListItem[];
  activeMatchId: string;
  filter: MatchFilterKey;
  onFilterChange: (next: MatchFilterKey) => void;
  onSelectMatch: (matchId: string) => void;
  onOpenResults: () => void;
}

const FORMAT_LABELS: Record<MatchFormat, string> = {
  t20i: "T20I",
  odi: "ODI",
  test: "TEST",
  ipl: "IPL",
  bbl: "BBL",
  sa20: "SA20"
};

function getCardFooterNote(m: MatchListItem): string {
  if (m.scorecard.resultText) return m.scorecard.resultText;
  if (m.status === "innings_break" && m.scorecard.target) {
    return `Innings Break · Target ${m.scorecard.target}`;
  }
  if (m.status === "toss" && m.context?.toss) {
    return `${m.context.toss.winnerShort} won toss · opt to ${m.context.toss.decision}`;
  }
  if (m.status === "team_declaration") {
    return "Playing XIs declared · starting soon";
  }
  if (m.context?.toss) {
    return `${m.context.toss.winnerShort} opt to ${m.context.toss.decision} · ${m.scorecard.winProbability.favored} ${m.scorecard.winProbability.favoredPct}%`;
  }
  return `${m.scorecard.winProbability.favored} favored (${m.scorecard.winProbability.favoredPct}%)`;
}

export function MatchSelector({
  matches,
  activeMatchId,
  filter,
  onFilterChange,
  onSelectMatch,
  onOpenResults
}: Props) {
  if (matches.length === 0) return null;

  const liveCount = matches.filter((m) => m.status === "live").length;
  const visible =
    filter === "all"
      ? matches
      : filter === "women"
        ? matches.filter((m) => m.category === "women")
        : matches.filter((m) => (m.format || "t20i") === filter);

  const filters: Array<{ key: MatchFilterKey; label: string }> = [
    { key: "all", label: "All" },
    { key: "t20i", label: "T20I" },
    { key: "odi", label: "ODI" },
    { key: "test", label: "Test" },
    { key: "ipl", label: "IPL" },
    { key: "bbl", label: "BBL" },
    { key: "sa20", label: "SA20" },
    { key: "women", label: "Women's" }
  ];

  return (
    <section aria-label="Top live matches" className="mb-4 space-y-2.5">
      {/* CREX-style sub-header: Top Matches · Live (N) · Format pills · Schedule/Results > */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="border-b-2 border-[#FF3B30] pb-0.5 text-sm font-bold text-white">
              Top Matches
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF3B30]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B30] animate-pulse-dot" />
              Live ({liveCount || matches.length})
            </span>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto">
            {filters.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onFilterChange(item.key)}
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] ${
                  filter === item.key
                    ? "bg-[#0057FF] text-white"
                    : "border border-white/10 bg-[#18202A] text-slate-300 hover:border-white/25 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenResults}
          className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#3378FF] transition hover:text-white"
        >
          Results &amp; Archive
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Iconic CREX Horizontal Match Cards */}
      <div className="flex gap-3 overflow-x-auto pb-1.5">
        {visible.map((m) => {
          const isActive = m.id === activeMatchId;
          const battingIsA = m.scorecard.battingTeam === m.teamA;
          const battingIsB = m.scorecard.battingTeam === m.teamB;
          const statusText =
            m.status === "toss"
              ? "Toss"
              : m.status === "team_declaration"
                ? "XI Out"
                : m.status === "innings_break"
                  ? "Break"
                  : m.status === "completed"
                    ? "Final"
                    : "Live";
          const isLive = m.status === "live";

          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectMatch(m.id)}
              className={`group flex min-w-[275px] shrink-0 flex-col justify-between rounded-xl border p-3 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] ${
                isActive
                  ? "border-[#00A260] bg-[#18202A] ring-1 ring-[#00A260]/40"
                  : "border-white/[0.08] bg-[#18202A]/90 hover:border-white/20 hover:bg-[#1D2632]"
              }`}
            >
              {/* Tiny muted fixture header */}
              <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400">
                <span className="truncate">
                  {FORMAT_LABELS[m.format || "t20i"]}
                  {m.category === "women" ? " (W)" : ""},{" "}
                  {m.context?.venue || m.venue.split(",")[0]}
                </span>
                {isActive && (
                  <span className="shrink-0 rounded bg-[#00A260]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#00A260]">
                    VIEWING
                  </span>
                )}
              </div>

              {/* Middle: 2-row team scores + vertical divider + right status */}
              <div className="my-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-2">
                  {/* Team A row */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex min-w-0 items-center gap-2 text-xs font-bold text-white">
                      <TeamFlag shortName={m.teamAShort} size="sm" />
                      <span className="truncate">{m.teamAShort}</span>
                    </span>
                    <span className="tabular text-xs font-semibold">
                      {battingIsA ? (
                        <>
                          <span className="text-[#4DA3FF] font-bold">
                            {m.scorecard.runs}-{m.scorecard.wickets}
                          </span>{" "}
                          <span className="text-[10px] text-slate-400">{m.scorecard.overs}</span>
                          <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-[#EDD500]" title="Batting" />
                        </>
                      ) : (
                        <span className="text-[10px] font-normal text-slate-500">
                          {m.currentInnings === 2 ? "1st inn" : "Yet to bat"}
                        </span>
                      )}
                    </span>
                  </div>

                  {/* Team B row */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex min-w-0 items-center gap-2 text-xs font-bold text-white">
                      <TeamFlag shortName={m.teamBShort} size="sm" />
                      <span className="truncate">{m.teamBShort}</span>
                    </span>
                    <span className="tabular text-xs font-semibold">
                      {battingIsB ? (
                        <>
                          <span className="text-[#4DA3FF] font-bold">
                            {m.scorecard.runs}-{m.scorecard.wickets}
                          </span>{" "}
                          <span className="text-[10px] text-slate-400">{m.scorecard.overs}</span>
                          <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-[#EDD500]" title="Batting" />
                        </>
                      ) : (
                        <span className="text-[10px] font-normal text-slate-500">
                          {m.currentInnings === 2 ? "1st inn" : "Yet to bat"}
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Vertical divider + Live status */}
                <div className="flex w-[58px] shrink-0 flex-col items-center justify-center border-l border-white/[0.08] pl-2">
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-bold ${
                      isLive ? "text-[#FF3B30]" : "text-[#EDD500]"
                    }`}
                  >
                    {isLive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B30] animate-pulse-dot" />
                    )}
                    {statusText}
                  </span>
                </div>
              </div>

              {/* Bottom warm amber CREX status note */}
              <div className="truncate text-[11px] font-medium text-[#EDD500]/90">
                {getCardFooterNote(m)}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
