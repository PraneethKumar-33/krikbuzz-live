import { useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import {
  BATTING_STATS,
  BOWLING_STATS,
  STATS_CATEGORIES,
  STATS_TOURNAMENTS,
  type StatsCategoryKey,
  type StatsTournamentKey
} from "../data/crexSections";
import { PlayerAvatar } from "./PlayerAvatar";
import type { SelectedPlayerRef } from "./PlayerModal";
import { TeamFlag } from "./TeamFlag";

interface Props {
  onSelectPlayer: (player: SelectedPlayerRef) => void;
}

export function StatsCornerView({ onSelectPlayer }: Props) {
  const [tournament, setTournament] = useState<StatsTournamentKey>("bbl-26");
  const [category, setCategory] = useState<StatsCategoryKey>("runs");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const tournamentLabel = STATS_TOURNAMENTS.find((t) => t.key === tournament)?.label || "";
  const categoryMeta = STATS_CATEGORIES.find((c) => c.key === category) || STATS_CATEGORIES[0];

  const isBowling = category === "wickets";

  const battingRows = useMemo(() => {
    const base = [...BATTING_STATS[tournament]];
    if (category === "sr") {
      base.sort((a, b) => Number(b.sr) - Number(a.sr));
    } else if (category === "sixes") {
      base.sort((a, b) => b.sixes - a.sixes);
    } else {
      base.sort((a, b) => b.runs - a.runs);
    }
    return base.map((r, i) => ({ ...r, rank: i + 1 }));
  }, [tournament, category]);

  const bowlingRows = useMemo(() => {
    return [...BOWLING_STATS[tournament]].sort((a, b) => b.wickets - a.wickets).map((r, i) => ({ ...r, rank: i + 1 }));
  }, [tournament]);

  const podium = useMemo(() => {
    const source = isBowling
      ? bowlingRows.slice(0, 3).map((r) => ({ name: r.name, team: r.team, short: r.short, stat: String(r.wickets) }))
      : battingRows.slice(0, 3).map((r) => ({
          name: r.name,
          team: r.team,
          short: r.short,
          stat: category === "sr" ? r.sr : category === "sixes" ? String(r.sixes) : String(r.runs)
        }));
    // Arrange as #2 (left), #1 (center tallest), #3 (right) matching CREX Image 4
    return {
      first: source[0],
      second: source[1],
      third: source[2]
    };
  }, [isBowling, bowlingRows, battingRows, category]);

  return (
    <section aria-label="Cricket Stats Corner" className="space-y-4">
      {/* Dramatic Stadium Hero Banner + Top-3 Podium (Exact CREX Image 4) */}
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#0d1520] via-[#121c27] to-[#1a221c] px-5 pt-6 sm:px-8">
        {/* Floodlight stadium glow */}
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(ellipse 55% 80% at 75% 20%, rgba(237,213,0,0.22), transparent 65%), radial-gradient(ellipse 40% 60% at 15% 85%, rgba(0,162,96,0.22), transparent 70%)"
          }}
        />

        <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          {/* Left Hero Title */}
          <div className="border-l-2 border-white/60 pb-6 pl-4">
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {categoryMeta.titlePrefix} {tournamentLabel}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setFiltersOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-black/40 px-4 py-2 text-xs font-bold text-[#3378FF] backdrop-blur transition hover:border-[#0057FF] hover:bg-[#0057FF]/15"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Apply Filters
              </button>
              <span className="text-[11px] text-slate-400">Snapshot dataset · Click any player for profile</span>
            </div>
          </div>

          {/* Right Top-3 Podium (#2 Left, #1 Center, #3 Right) */}
          {podium.first && (
            <div className="flex items-end gap-3 self-center sm:gap-5 md:self-end">
              {podium.second && (
                <button
                  type="button"
                  onClick={() =>
                    onSelectPlayer({
                      name: podium.second!.name,
                      teamName: podium.second!.team,
                      teamShort: podium.second!.short
                    })
                  }
                  className="group flex flex-col items-center text-center focus:outline-none"
                >
                  <span className="max-w-[126px] truncate text-[11px] font-bold uppercase tracking-wide text-slate-300">
                    {podium.second.name.split(" ").slice(-1)[0]}
                  </span>
                  <span className="tabular text-xl font-black text-white sm:text-2xl">
                    {podium.second.stat}
                  </span>
                  <PlayerAvatar
                    name={podium.second.name}
                    teamShort={podium.second.short}
                    size="lg"
                    className="mt-1 h-16 w-16 transition group-hover:scale-105 sm:h-20 sm:w-20"
                  />
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  onSelectPlayer({
                    name: podium.first!.name,
                    teamName: podium.first!.team,
                    teamShort: podium.first!.short
                  })
                }
                className="group flex flex-col items-center text-center focus:outline-none"
              >
                <span className="max-w-[120px] truncate text-xs font-extrabold uppercase tracking-wide text-[#EDD500]">
                  {podium.first.name.split(" ").slice(-1)[0]}
                </span>
                <span className="tabular text-3xl font-black text-white sm:text-4xl">
                  {podium.first.stat}
                </span>
                <PlayerAvatar
                  name={podium.first.name}
                  teamShort={podium.first.short}
                  size="lg"
                  className="mt-1 h-24 w-24 ring-[#EDD500]/60 transition group-hover:scale-105 sm:h-28 sm:w-28"
                />
              </button>

              {podium.third && (
                <button
                  type="button"
                  onClick={() =>
                    onSelectPlayer({
                      name: podium.third!.name,
                      teamName: podium.third!.team,
                      teamShort: podium.third!.short
                    })
                  }
                  className="group flex flex-col items-center text-center focus:outline-none"
                >
                  <span className="max-w-[100px] truncate text-[11px] font-bold uppercase tracking-wide text-slate-300">
                    {podium.third.name.split(" ").slice(-1)[0]}
                  </span>
                  <span className="tabular text-xl font-black text-white sm:text-2xl">
                    {podium.third.stat}
                  </span>
                  <PlayerAvatar
                    name={podium.third.name}
                    teamShort={podium.third.short}
                    size="lg"
                    className="mt-1 h-16 w-16 transition group-hover:scale-105 sm:h-20 sm:w-20"
                  />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Expandable Filter Panel */}
      {filtersOpen && (
        <div className="crex-card flex flex-wrap items-center gap-4 rounded-2xl p-4">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="stats-tournament-select" className="text-xs font-bold text-slate-400">
              Tournament / Format:
            </label>
            <select
              id="stats-tournament-select"
              value={tournament}
              onChange={(e) => setTournament(e.target.value as StatsTournamentKey)}
              className="rounded-xl border border-white/15 bg-[#0F141A] px-3 py-1.5 text-xs font-bold text-white focus:border-[#0057FF] focus:outline-none"
            >
              {STATS_TOURNAMENTS.map((t) => (
                <option key={t.key} value={t.key}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {STATS_CATEGORIES.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setCategory(c.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  category === c.key
                    ? "bg-[#0057FF] text-white"
                    : "bg-[#0F141A] text-slate-300 ring-1 ring-white/10 hover:text-white"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Sleek Leaderboard Table (Highlighted Active Metric Column) */}
      <div className="crex-card overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          {!isBowling ? (
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead className="border-b border-white/10 bg-[#141B23] text-[11px] font-semibold text-slate-400">
                <tr>
                  <th className="py-3 pl-5 pr-2">No.</th>
                  <th className="py-3 pr-3">Player</th>
                  <th className="px-3 py-3 text-center">Team</th>
                  <th className={`px-3 py-3 text-right ${category === "runs" ? "bg-[#0057FF]/15 text-[#3378FF]" : ""}`}>Runs</th>
                  <th className="px-3 py-3 text-right">Mat</th>
                  <th className="px-3 py-3 text-right">Inns</th>
                  <th className="px-3 py-3 text-right">HS</th>
                  <th className="px-3 py-3 text-right">Avg</th>
                  <th className={`px-3 py-3 text-right ${category === "sr" ? "bg-[#0057FF]/15 text-[#3378FF]" : ""}`}>SR</th>
                  <th className="px-3 py-3 text-right">100</th>
                  <th className="px-3 py-3 text-right">50</th>
                  <th className="px-3 py-3 text-right">4s</th>
                  <th className={`py-3 pl-3 pr-5 text-right ${category === "sixes" ? "bg-[#0057FF]/15 text-[#3378FF]" : ""}`}>6s</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {battingRows.map((row) => (
                  <tr
                    key={`${tournament}-${row.name}`}
                    onClick={() =>
                      onSelectPlayer({ name: row.name, teamName: row.team, teamShort: row.short })
                    }
                    className="cursor-pointer transition hover:bg-white/[0.04]"
                  >
                    <td className="tabular py-3.5 pl-5 pr-2 font-bold text-slate-400">{row.rank}</td>
                    <td className="py-3.5 pr-3">
                      <span className="inline-flex items-center gap-2.5 font-bold text-white">
                        <PlayerAvatar name={row.name} teamShort={row.short} size="sm" />
                        <span>{row.name}</span>
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-center">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-300">
                        <TeamFlag shortName={row.short} size="sm" />
                        <span>{row.short}</span>
                      </span>
                    </td>
                    <td className={`tabular px-3 py-3.5 text-right font-extrabold ${category === "runs" ? "bg-[#0057FF]/10 text-white" : "text-slate-200"}`}>
                      {row.runs}
                    </td>
                    <td className="tabular px-3 py-3.5 text-right text-slate-300">{row.mat}</td>
                    <td className="tabular px-3 py-3.5 text-right text-slate-300">{row.inns}</td>
                    <td className="tabular px-3 py-3.5 text-right text-slate-200">{row.hs}</td>
                    <td className="tabular px-3 py-3.5 text-right text-slate-200">{row.avg}</td>
                    <td className={`tabular px-3 py-3.5 text-right font-bold ${category === "sr" ? "bg-[#0057FF]/10 text-white" : "text-slate-200"}`}>
                      {row.sr}
                    </td>
                    <td className="tabular px-3 py-3.5 text-right text-slate-300">{row.hundreds}</td>
                    <td className="tabular px-3 py-3.5 text-right text-slate-300">{row.fifties}</td>
                    <td className="tabular px-3 py-3.5 text-right text-slate-300">{row.fours}</td>
                    <td className={`tabular py-3.5 pl-3 pr-5 text-right font-bold ${category === "sixes" ? "bg-[#0057FF]/10 text-[#B6FF2E]" : "text-slate-200"}`}>
                      {row.sixes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead className="border-b border-white/10 bg-[#141B23] text-[11px] font-semibold text-slate-400">
                <tr>
                  <th className="py-3 pl-5 pr-2">No.</th>
                  <th className="py-3 pr-3">Player</th>
                  <th className="px-3 py-3 text-center">Team</th>
                  <th className="bg-[#0057FF]/15 px-3 py-3 text-right text-[#3378FF]">Wkts</th>
                  <th className="px-3 py-3 text-right">Mat</th>
                  <th className="px-3 py-3 text-right">Inns</th>
                  <th className="px-3 py-3 text-right">Overs</th>
                  <th className="px-3 py-3 text-right">Econ</th>
                  <th className="px-3 py-3 text-right">Avg</th>
                  <th className="px-3 py-3 text-right">BBI</th>
                  <th className="px-3 py-3 text-right">4W</th>
                  <th className="py-3 pl-3 pr-5 text-right">5W</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {bowlingRows.map((row) => (
                  <tr
                    key={`${tournament}-${row.name}`}
                    onClick={() =>
                      onSelectPlayer({ name: row.name, teamName: row.team, teamShort: row.short })
                    }
                    className="cursor-pointer transition hover:bg-white/[0.04]"
                  >
                    <td className="tabular py-3.5 pl-5 pr-2 font-bold text-slate-400">{row.rank}</td>
                    <td className="py-3.5 pr-3">
                      <span className="inline-flex items-center gap-2.5 font-bold text-white">
                        <PlayerAvatar name={row.name} teamShort={row.short} size="sm" />
                        <span>{row.name}</span>
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-center">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-300">
                        <TeamFlag shortName={row.short} size="sm" />
                        <span>{row.short}</span>
                      </span>
                    </td>
                    <td className="tabular bg-[#0057FF]/10 px-3 py-3.5 text-right font-extrabold text-white">
                      {row.wickets}
                    </td>
                    <td className="tabular px-3 py-3.5 text-right text-slate-300">{row.mat}</td>
                    <td className="tabular px-3 py-3.5 text-right text-slate-300">{row.inns}</td>
                    <td className="tabular px-3 py-3.5 text-right text-slate-300">{row.overs}</td>
                    <td className="tabular px-3 py-3.5 text-right text-[#00A260]">{row.econ}</td>
                    <td className="tabular px-3 py-3.5 text-right text-slate-200">{row.avg}</td>
                    <td className="tabular px-3 py-3.5 text-right font-semibold text-[#EDD500]">{row.bbf}</td>
                    <td className="tabular px-3 py-3.5 text-right text-slate-300">{row.fourW}</td>
                    <td className="tabular py-3.5 pl-3 pr-5 text-right text-slate-300">{row.fiveW}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}
