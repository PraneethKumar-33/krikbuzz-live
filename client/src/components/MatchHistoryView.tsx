import { useCallback, useEffect, useState } from "react";
import { Award, Calendar, Cloud, MapPin, Search, Sparkles, Trophy, Users, X } from "lucide-react";
import { api } from "../lib/api";
import type { MatchHistoryRecord } from "../types";
import { PlayerAvatar } from "./PlayerAvatar";
import type { SelectedPlayerRef } from "./PlayerModal";
import { TeamFlag } from "./TeamFlag";

interface Props {
  onSelectPlayer: (player: SelectedPlayerRef) => void;
}

const FILTERS = [
  { key: "all", label: "All" },
  { key: "live_recorded", label: "Recorded Live" },
  { key: "t20i", label: "T20I" },
  { key: "odi", label: "ODI" },
  { key: "test", label: "Test" },
  { key: "ipl", label: "IPL" },
  { key: "bbl", label: "BBL" },
  { key: "sa20", label: "SA20" },
  { key: "women", label: "Women's" },
  { key: "men", label: "Men's" }
] as const;

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  } catch {
    return iso.slice(0, 10);
  }
}

export function MatchHistoryView({ onSelectPlayer }: Props) {
  const [records, setRecords] = useState<MatchHistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<MatchHistoryRecord | null>(null);

  const loadHistory = useCallback(async () => {
    try {
      const format =
        activeFilter === "men" || activeFilter === "women" ? undefined : activeFilter;
      const category =
        activeFilter === "men" || activeFilter === "women" ? activeFilter : undefined;
      const res = await api.getMatchHistory({ format, category, search });
      setRecords(res.history);
    } catch {
      // keep previous list on transient error
    } finally {
      setLoading(false);
    }
  }, [activeFilter, search]);

  useEffect(() => {
    void loadHistory();
    const timer = window.setInterval(() => void loadHistory(), 10000);
    return () => clearInterval(timer);
  }, [loadHistory]);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const liveCount = records.filter((r) => r.source === "live_recorded").length;
  const menCount = records.filter((r) => r.category === "men").length;
  const womenCount = records.filter((r) => r.category === "women").length;

  return (
    <section aria-label="Previous matches and recorded results" className="space-y-4">
      {/* Header + Search */}
      <div className="crex-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-lg font-extrabold text-white">
              <Trophy className="h-5 w-5 text-[#EDD500]" />
              Previous Matches &amp; Recorded Results
            </h1>
            <p className="mt-0.5 text-xs text-slate-400">
              Every completed live match is auto-recorded permanently alongside our international &amp; league archive.
            </p>
          </div>

          {/* Search input */}
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search team, player, venue..."
              aria-label="Search past matches"
              className="w-full rounded-xl border border-white/10 bg-[#0F141A] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-[#0057FF] focus:outline-none focus:ring-1 focus:ring-[#0057FF]"
            />
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            { label: "Total Recorded", value: records.length, accent: "text-white" },
            { label: "Recorded Live", value: liveCount, accent: "text-[#00A260]" },
            { label: "Men's Matches", value: menCount, accent: "text-[#3378FF]" },
            { label: "Women's Matches", value: womenCount, accent: "text-[#B6FF2E]" }
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-xl border border-white/[0.06] bg-[#0F141A] px-3 py-2.5"
            >
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                {kpi.label}
              </div>
              <div className={`tabular mt-0.5 text-xl font-black ${kpi.accent}`}>
                {kpi.value}
              </div>
            </div>
          ))}
        </div>

        {/* Filter pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setActiveFilter(f.key)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-[11px] font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] ${
                activeFilter === f.key
                  ? "bg-[#0057FF] text-white shadow-sm shadow-[#0057FF]/30"
                  : "bg-[#0F141A] text-slate-400 ring-1 ring-white/10 hover:text-white"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results grid */}
      {loading ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl bg-[#18202A]" />
          ))}
        </div>
      ) : records.length === 0 ? (
        <div className="crex-card rounded-2xl py-14 text-center text-sm text-slate-400">
          No recorded matches match that filter yet.
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {records.map((rec) => {
            const isLiveRec = rec.source === "live_recorded";
            return (
              <button
                key={rec.id}
                type="button"
                onClick={() => setSelected(rec)}
                className="crex-card group flex flex-col justify-between rounded-2xl p-4 text-left transition hover:border-[#00A260]/60 hover:bg-[#1C2632] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00A260]"
              >
                <div>
                  {/* Top meta badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded px-1.5 py-0.5 font-bold uppercase tracking-wider ${
                          isLiveRec
                            ? "bg-[#00A260]/20 text-[#00A260] ring-1 ring-[#00A260]/40"
                            : "bg-[#0057FF]/15 text-[#3378FF] ring-1 ring-[#0057FF]/35"
                        }`}
                      >
                        {isLiveRec ? "Recorded Live" : "Archive"}
                      </span>
                      <span className="rounded bg-[#0F141A] px-1.5 py-0.5 font-bold uppercase text-slate-300 ring-1 ring-white/10">
                        {rec.format === "test" ? "TEST · WTC" : rec.format.toUpperCase()}
                      </span>
                      {rec.category === "women" && (
                        <span className="rounded bg-[#B6FF2E]/15 px-1.5 py-0.5 font-bold text-[#B6FF2E]">
                          W
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Calendar className="h-3 w-3" />
                      {formatDate(rec.playedAt)}
                    </span>
                  </div>

                  <div className="mt-2 truncate text-[11px] font-medium text-slate-400">
                    {rec.seriesLabel}
                  </div>

                  {/* Innings scorelines */}
                  <div className="mt-2.5 space-y-1.5">
                    {[rec.innings1, rec.innings2].map(
                      (inn) =>
                        inn && (
                          <div
                            key={`${rec.id}-${inn.short}-${inn.runs}`}
                            className="flex items-center justify-between gap-2 text-xs"
                          >
                            <span className="inline-flex min-w-0 items-center gap-2 font-semibold text-white">
                              <TeamFlag shortName={inn.short} size="sm" />
                              <span
                                className={`truncate ${
                                  rec.winnerShort === inn.short ? "text-white" : "text-slate-300"
                                }`}
                              >
                                {inn.team}
                              </span>
                            </span>
                            <span className="tabular shrink-0 font-bold text-slate-100">
                              {inn.runs}/{inn.wickets}{" "}
                              <span className="text-[10px] font-normal text-slate-400">
                                ({inn.overs})
                              </span>
                            </span>
                          </div>
                        )
                    )}
                  </div>

                  {/* Result line */}
                  <div className="mt-3 rounded-lg bg-[#0F141A] px-2.5 py-1.5 text-xs font-bold text-[#B6FF2E] ring-1 ring-white/[0.06]">
                    {rec.resultText}
                  </div>
                </div>

                {/* Footer: POTM + Venue */}
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5 text-[11px]">
                  <span className="inline-flex min-w-0 items-center gap-1.5 text-[#EDD500]">
                    <Award className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate font-semibold">{rec.playerOfMatch}</span>
                  </span>
                  <span className="truncate text-slate-500">{rec.venue.split(",")[0]}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Detailed Archived Match Replay Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="history-modal-title"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-white/15 bg-[#18202A] shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative border-b border-white/10 bg-[#0F141A] p-5">
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close match summary"
                className="absolute right-4 top-4 rounded-full bg-[#18202A] p-1.5 text-slate-300 ring-1 ring-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex flex-wrap items-center gap-2 text-[10px]">
                <span
                  className={`rounded px-2 py-0.5 font-bold uppercase ${
                    selected.source === "live_recorded"
                      ? "bg-[#00A260]/20 text-[#00A260]"
                      : "bg-[#0057FF]/20 text-[#3378FF]"
                  }`}
                >
                  {selected.source === "live_recorded" ? "Recorded Live" : "Historical Archive"}
                </span>
                <span className="text-slate-400">{selected.seriesLabel}</span>
                <span className="text-slate-500">· {formatDate(selected.playedAt)}</span>
              </div>

              <h2
                id="history-modal-title"
                className="mt-2 flex flex-wrap items-center gap-2 text-lg font-extrabold text-white"
              >
                <TeamFlag shortName={selected.teamAShort} size="md" />
                <span>{selected.teamA}</span>
                <span className="text-xs font-normal text-slate-500">vs</span>
                <TeamFlag shortName={selected.teamBShort} size="md" />
                <span>{selected.teamB}</span>
              </h2>

              <p className="mt-1.5 text-sm font-bold text-[#B6FF2E]">{selected.resultText}</p>
            </div>

            <div className="space-y-4 p-5">
              {/* Toss / Venue / Weather / POTM */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                <div className="rounded-xl bg-[#0F141A] p-3 ring-1 ring-white/[0.06]">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                    <MapPin className="h-3.5 w-3.5 text-[#00A260]" /> {selected.venue}
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-400">
                    {selected.capacity > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {selected.attendance.toLocaleString("en-IN")} /{" "}
                        {selected.capacity.toLocaleString("en-IN")}
                      </span>
                    )}
                    {selected.weatherSummary && (
                      <span className="inline-flex items-center gap-1">
                        <Cloud className="h-3 w-3" /> {selected.weatherSummary}
                      </span>
                    )}
                  </div>
                  {selected.tossSummary && (
                    <p className="mt-1.5 text-[11px] text-[#EDD500]">{selected.tossSummary}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onSelectPlayer({
                      name: selected.playerOfMatch,
                      teamName:
                        selected.playerOfMatchShort === selected.teamAShort
                          ? selected.teamA
                          : selected.teamB,
                      teamShort: selected.playerOfMatchShort
                    })
                  }
                  className="flex items-center gap-3 rounded-xl bg-[#0F141A] p-3 text-left ring-1 ring-[#EDD500]/30 transition hover:bg-[#141A22]"
                >
                  <PlayerAvatar
                    name={selected.playerOfMatch}
                    teamShort={selected.playerOfMatchShort}
                    size="md"
                  />
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#EDD500]">
                      Player of the Match
                    </div>
                    <div className="text-sm font-extrabold text-white">
                      {selected.playerOfMatch}
                    </div>
                    <div className="text-[10px] text-slate-400">Tap for career stats &amp; form</div>
                  </div>
                </button>
              </div>

              {/* Innings scorecards */}
              <div className="grid gap-3 sm:grid-cols-2">
                {[selected.innings1, selected.innings2].map(
                  (inn) =>
                    inn && (
                      <div
                        key={inn.team}
                        className="rounded-xl border border-white/[0.08] bg-[#0F141A] p-3.5 text-xs"
                      >
                        <div className="mb-2 flex items-center justify-between border-b border-white/[0.08] pb-2">
                          <span className="inline-flex items-center gap-1.5 font-bold text-white">
                            <TeamFlag shortName={inn.short} size="sm" /> {inn.team}
                          </span>
                          <span className="tabular font-extrabold text-[#B6FF2E]">
                            {inn.runs}/{inn.wickets} ({inn.overs})
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            Top Batters
                          </div>
                          {inn.topBatters.map((b) => (
                            <div key={b.name} className="flex items-center justify-between">
                              <button
                                type="button"
                                onClick={() =>
                                  onSelectPlayer({
                                    name: b.name,
                                    teamName: inn.team,
                                    teamShort: inn.short
                                  })
                                }
                                className="flex items-center gap-1.5 text-left font-medium text-slate-200 hover:text-[#B6FF2E] hover:underline"
                              >
                                <PlayerAvatar name={b.name} teamShort={inn.short} size="xs" />
                                {b.name}
                              </button>
                              <span className="tabular text-slate-300">
                                <strong className="text-white">{b.runs}</strong> ({b.balls})
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="mt-3 space-y-1.5 border-t border-white/[0.06] pt-2">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            Top Bowlers
                          </div>
                          {inn.topBowlers.map((bw) => (
                            <div key={bw.name} className="flex items-center justify-between">
                              <span className="text-slate-300">{bw.name}</span>
                              <span className="tabular font-semibold text-[#00A260]">
                                {bw.wickets}/{bw.runs}{" "}
                                <span className="font-normal text-slate-500">({bw.overs})</span>
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                )}
              </div>

              {/* Match Highlights */}
              {selected.highlights.length > 0 && (
                <div className="rounded-xl border border-[#00A260]/30 bg-[#00A260]/[0.06] p-3.5 text-xs">
                  <div className="mb-1.5 flex items-center gap-1.5 font-bold text-[#00A260]">
                    <Sparkles className="h-3.5 w-3.5" /> Key Highlights
                  </div>
                  <ul className="space-y-1 text-slate-200">
                    {selected.highlights.map((h, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="font-mono text-[#EDD500]">0{i + 1}</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
