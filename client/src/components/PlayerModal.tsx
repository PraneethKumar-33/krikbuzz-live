import { useEffect } from "react";
import { Flame, TrendingUp, X } from "lucide-react";
import { buildRichPlayerStats } from "../data/playerProfiles";
import type { BatterStats, BowlerStats, MatchInfo, PlayerProfile, Scorecard } from "../types";
import { PlayerAvatar } from "./PlayerAvatar";
import { TeamFlag } from "./TeamFlag";

export interface SelectedPlayerRef {
  name: string;
  teamName: string;
  teamShort: string;
}

interface Props {
  selected: SelectedPlayerRef | null;
  match: MatchInfo;
  scorecard: Scorecard;
  onClose: () => void;
}

export function PlayerModal({ selected, match, scorecard, onClose }: Props) {
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, onClose]);

  if (!selected) return null;

  const profile: PlayerProfile | undefined = [
    ...scorecard.teamAXI,
    ...scorecard.teamBXI
  ].find((p) => p.name === selected.name);

  const stats = buildRichPlayerStats(
    selected.name,
    selected.teamName,
    selected.teamShort,
    profile
  );

  // Pull live stats from the active match if player has batted/bowled today
  const allBatters: BatterStats[] = [
    ...scorecard.innings1.batters,
    ...(scorecard.innings2?.batters || [])
  ];
  const allBowlers: BowlerStats[] = [
    ...scorecard.innings1.bowlers,
    ...(scorecard.innings2?.bowlers || [])
  ];
  const todayBat = allBatters.find((b) => b.name === selected.name);
  const todayBowl = allBowlers.find((b) => b.name === selected.name);

  const isBowlerView = stats.role === "BOWL";
  const maxBar = Math.max(
    1,
    ...stats.last10Form.map((f) => (isBowlerView ? (f.wickets ?? 0) : f.runs))
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="player-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-slate-700/90 bg-gradient-to-b from-stadium-850 via-stadium-900 to-stadium-950 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hero Header */}
        <div className="relative overflow-hidden border-b border-slate-800 bg-gradient-to-br from-slate-800/70 via-stadium-900 to-stadium-950 p-5">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-emerald-500/10 blur-2xl" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close player profile"
            className="absolute right-4 top-4 rounded-full bg-slate-900/80 p-1.5 text-slate-300 ring-1 ring-slate-700 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-4">
            <PlayerAvatar name={stats.name} teamShort={stats.teamShort} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <TeamFlag shortName={stats.teamShort} size="md" />
                <span className="text-xs font-semibold text-slate-300">{stats.teamName}</span>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-300">
                  {stats.role}
                </span>
                {stats.isCaptain && (
                  <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                    CAPTAIN
                  </span>
                )}
                {stats.isWicketKeeper && (
                  <span className="rounded bg-sky-400/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-300">
                    WK
                  </span>
                )}
              </div>
              <h2
                id="player-modal-title"
                className="mt-1 truncate text-xl font-extrabold tracking-tight text-white"
              >
                {stats.name}
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {stats.battingStyle} · {stats.bowlingStyle} · Jersey #{stats.jerseyNumber}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-5">
          {/* Today's Live Match Performance */}
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] p-3.5">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-emerald-300">
                <Flame className="h-3.5 w-3.5" /> This Match ({match.shortTitle})
              </span>
              <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                LIVE
              </span>
            </div>

            {todayBat || todayBowl ? (
              <div className="grid grid-cols-2 gap-2 text-xs">
                {todayBat && (
                  <div className="rounded-xl bg-slate-950/60 p-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      Batting
                    </div>
                    <div className="tabular mt-0.5 text-lg font-extrabold text-white">
                      {todayBat.runs}
                      <span className="ml-1 text-xs font-medium text-slate-400">
                        ({todayBat.balls})
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {todayBat.fours}x4 · {todayBat.sixes}x6 · SR {todayBat.strikeRate}
                    </div>
                  </div>
                )}
                {todayBowl && (
                  <div className="rounded-xl bg-slate-950/60 p-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      Bowling
                    </div>
                    <div className="tabular mt-0.5 text-lg font-extrabold text-white">
                      {todayBowl.wickets}/{todayBowl.runs}
                      <span className="ml-1 text-xs font-medium text-slate-400">
                        ({todayBowl.overs})
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Econ {todayBowl.economy} · Wd {todayBowl.wides} · Nb {todayBowl.noBalls}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-400">Yet to bat or bowl in this match.</p>
            )}
          </div>

          {/* Career T20I Stats */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                T20I Career Snapshot
              </h3>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] uppercase text-slate-500">
                Sim Profile
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {[
                { label: "MAT", value: String(stats.matches) },
                { label: "RUNS", value: stats.runs.toLocaleString("en-IN") },
                { label: "AVG", value: String(stats.average) },
                { label: "SR", value: String(stats.strikeRate) },
                { label: "HS", value: stats.highScore },
                {
                  label: stats.wickets > 0 ? "WKTS" : "50/100",
                  value: stats.wickets > 0 ? String(stats.wickets) : `${stats.fifties}/${stats.hundreds}`
                }
              ].map((cell) => (
                <div
                  key={cell.label}
                  className="rounded-xl border border-slate-800 bg-stadium-850/80 px-2 py-2.5 text-center"
                >
                  <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                    {cell.label}
                  </div>
                  <div className="tabular mt-0.5 text-sm font-extrabold text-white">
                    {cell.value}
                  </div>
                </div>
              ))}
            </div>

            {stats.wickets > 0 && (
              <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl border border-slate-800 bg-slate-950/50 py-2">
                  <div className="text-[9px] text-slate-500">ECONOMY</div>
                  <div className="tabular font-bold text-sky-300">{stats.economy}</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/50 py-2">
                  <div className="text-[9px] text-slate-500">BEST BOWL</div>
                  <div className="tabular font-bold text-emerald-300">{stats.bestBowling}</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/50 py-2">
                  <div className="text-[9px] text-slate-500">50s / 100s</div>
                  <div className="tabular font-bold text-amber-300">
                    {stats.fifties} / {stats.hundreds}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Past 10 Innings Form Bar Chart */}
          <div className="rounded-2xl border border-slate-800 bg-stadium-850/70 p-3.5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                <TrendingUp className="h-3.5 w-3.5 text-sky-400" />
                Last 10 Innings Form
              </span>
              <span className="text-[11px] text-slate-400">
                {isBowlerView ? (
                  <>
                    Avg <strong className="tabular text-emerald-300">{stats.recentAvg}</strong> wkts · Best{" "}
                    <strong className="tabular text-amber-300">{stats.recentBest}</strong>
                  </>
                ) : (
                  <>
                    Avg <strong className="tabular text-emerald-300">{stats.recentAvg}</strong> · Best{" "}
                    <strong className="tabular text-amber-300">{stats.recentBest}</strong>
                  </>
                )}
              </span>
            </div>

            {/* Vertical form bars */}
            <div className="grid grid-cols-10 items-end gap-1.5 h-28 pt-4">
              {stats.last10Form.map((inn, idx) => {
                const metric = isBowlerView ? (inn.wickets ?? 0) : inn.runs;
                const pct = Math.max(10, Math.round((metric / maxBar) * 100));
                const barColor = isBowlerView
                  ? metric >= 3
                    ? "bg-gradient-to-t from-emerald-600 to-emerald-300"
                    : metric >= 2
                      ? "bg-gradient-to-t from-sky-600 to-sky-300"
                      : metric === 1
                        ? "bg-slate-500"
                        : "bg-slate-700"
                  : metric >= 75
                    ? "bg-gradient-to-t from-purple-600 to-fuchsia-400"
                    : metric >= 50
                      ? "bg-gradient-to-t from-emerald-600 to-emerald-300"
                      : metric >= 25
                        ? "bg-gradient-to-t from-sky-600 to-sky-400"
                        : "bg-slate-600";

                const label = isBowlerView
                  ? `${inn.wickets ?? 0}/${inn.runsConceded ?? 0}`
                  : `${inn.runs}${inn.notOut ? "*" : ""}`;

                return (
                  <div
                    key={idx}
                    className="flex h-full flex-col items-center justify-end gap-1"
                    title={`vs ${inn.opponent}: ${label}${isBowlerView ? "" : ` (${inn.balls}b)`}`}
                  >
                    <span className="tabular text-[9px] font-bold text-slate-200 leading-none">
                      {isBowlerView ? `${inn.wickets ?? 0}W` : `${inn.runs}${inn.notOut ? "*" : ""}`}
                    </span>
                    <div
                      className={`w-full rounded-t-md transition-all duration-500 ${barColor}`}
                      style={{ height: `${pct}%` }}
                    />
                    <span className="text-[8px] font-medium text-slate-500 truncate max-w-full">
                      {inn.opponent.replace("-W", "")}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Compact innings pills row */}
            <div className="mt-3 flex flex-wrap gap-1">
              {stats.last10Form.map((inn, idx) => (
                <span
                  key={idx}
                  className="tabular rounded-md border border-slate-700/70 bg-slate-900/90 px-1.5 py-0.5 text-[10px] text-slate-300"
                >
                  <span className="text-slate-500 mr-1">{inn.opponent}</span>
                  <strong className="text-white">
                    {isBowlerView
                      ? `${inn.wickets ?? 0}/${inn.runsConceded ?? 0}`
                      : `${inn.runs}${inn.notOut ? "*" : ""}`}
                  </strong>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
