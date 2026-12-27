import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Calendar, Minus, Table2, Trophy } from "lucide-react";
import { IPL_CHAMPIONS, IPL_SEASONS, IPL_SEASON_YEARS } from "../data/iplHistory";
import {
  BBL_CHAMPIONS,
  BBL_SEASON_IDS,
  BBL_SEASONS,
  SA20_CHAMPIONS,
  SA20_SEASON_IDS,
  SA20_SEASONS,
  WPL_CHAMPIONS,
  WPL_SEASON_IDS,
  WPL_SEASONS,
  WTC_CHAMPIONS,
  WTC_CYCLE_IDS,
  WTC_CYCLES,
  type LeagueChampionRecord,
  type LeagueSeasonData
} from "../data/leagueHistory";
import {
  PLAYER_RANKINGS,
  type RankingCategory,
  type RankingFormat,
  type RankingGender,
  type StandingKey
} from "../data/tablesAndRankings";
import { PlayerAvatar } from "./PlayerAvatar";
import type { SelectedPlayerRef } from "./PlayerModal";
import { TeamFlag } from "./TeamFlag";

interface Props {
  initialSection?: "tables" | "rankings";
  onSelectPlayer: (player: SelectedPlayerRef) => void;
}

const STANDING_TABS: Array<{ key: StandingKey; label: string }> = [
  { key: "wtc", label: "WTC (Test)" },
  { key: "ipl", label: "IPL" },
  { key: "bbl", label: "BBL" },
  { key: "sa20", label: "SA20" },
  { key: "wpl", label: "WPL" }
];

function StatusTag({ tag }: { tag?: "C" | "R" | "Q" }) {
  if (tag === "C") {
    return (
      <span className="rounded bg-[#EDD500] px-1.5 py-0.5 text-[9px] font-black text-[#0F141A]">
        CHAMP
      </span>
    );
  }
  if (tag === "R") {
    return (
      <span className="rounded bg-[#0057FF]/25 px-1.5 py-0.5 text-[9px] font-bold text-[#3378FF]">
        RUNNER-UP
      </span>
    );
  }
  if (tag === "Q") {
    return (
      <span className="rounded bg-[#00A260]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#00A260]">
        Q
      </span>
    );
  }
  return null;
}

function LeagueSeasonTable({
  season,
  showBonusPoints
}: {
  season: LeagueSeasonData;
  showBonusPoints?: boolean;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EDD500]/35 bg-[#EDD500]/[0.07] px-3.5 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <Trophy className="h-4 w-4 shrink-0 text-[#EDD500]" />
          <span className="font-bold text-white">{season.label} Champion:</span>
          <span className="inline-flex items-center gap-1.5 font-extrabold text-[#EDD500]">
            <TeamFlag shortName={season.championShort} size="sm" />
            {season.champion}
          </span>
          <span className="text-slate-400">· Runner-up:</span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
            <TeamFlag shortName={season.runnerUpShort} size="sm" />
            {season.runnerUp}
          </span>
        </div>
        <span className="text-[11px] text-slate-300">{season.finalSummary}</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-xs">
          <thead className="border-b border-white/10 text-[10px] uppercase tracking-wider text-slate-400">
            <tr>
              <th className="py-2.5 pr-2">#</th>
              <th className="py-2.5 pr-3">Team</th>
              <th className="px-2 py-2.5 text-right">M</th>
              <th className="px-2 py-2.5 text-right">W</th>
              <th className="px-2 py-2.5 text-right">L</th>
              <th className="px-2 py-2.5 text-right">NR</th>
              {showBonusPoints && <th className="px-2 py-2.5 text-right">BP</th>}
              <th className="px-2 py-2.5 text-right">NRR</th>
              <th className="pl-2 py-2.5 text-right">PTS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {season.rows.map((row) => (
              <tr
                key={`${season.id}-${row.short}`}
                className={row.qualified ? "bg-[#00A260]/[0.06]" : "hover:bg-white/[0.03]"}
              >
                <td className="tabular py-3 pr-2 font-bold text-slate-400">{row.rank}</td>
                <td className="py-3 pr-3">
                  <span className="inline-flex items-center gap-2.5 font-semibold text-white">
                    <TeamFlag shortName={row.short} size="md" />
                    <span>{row.team}</span>
                    <StatusTag tag={row.tag} />
                  </span>
                </td>
                <td className="tabular px-2 py-3 text-right text-slate-300">{row.matches}</td>
                <td className="tabular px-2 py-3 text-right font-semibold text-[#00A260]">{row.won}</td>
                <td className="tabular px-2 py-3 text-right text-[#FF3B30]">{row.lost}</td>
                <td className="tabular px-2 py-3 text-right text-slate-400">{row.nr}</td>
                {showBonusPoints && (
                  <td className="tabular px-2 py-3 text-right text-slate-300">{row.bp ?? 0}</td>
                )}
                <td
                  className={`tabular px-2 py-3 text-right font-mono text-[11px] ${
                    row.nrr.startsWith("+") ? "text-[#00A260]" : "text-[#FF3B30]"
                  }`}
                >
                  {row.nrr}
                </td>
                <td className="tabular pl-2 py-3 text-right text-sm font-extrabold text-white">
                  {row.points}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ChampionsGrid({
  title,
  subtitle,
  records,
  availableIds,
  activeId,
  onSelect
}: {
  title: string;
  subtitle: string;
  records: LeagueChampionRecord[];
  availableIds: Set<string>;
  activeId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="crex-card rounded-2xl p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-extrabold text-white">
          <Trophy className="h-4 w-4 text-[#EDD500]" />
          {title}
        </h2>
        <span className="text-[11px] text-slate-400">{subtitle}</span>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {records.map((item) => {
          const hasTable = availableIds.has(item.seasonId);
          const active = hasTable && activeId === item.seasonId;
          return (
            <button
              key={item.seasonId}
              type="button"
              disabled={!hasTable}
              onClick={() => hasTable && onSelect(item.seasonId)}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition ${
                active
                  ? "border-[#00A260] bg-[#00A260]/15"
                  : hasTable
                    ? "border-white/[0.08] bg-[#0F141A] hover:border-[#0057FF]/60"
                    : "border-white/[0.05] bg-[#0F141A]/60 opacity-85 cursor-default"
              }`}
            >
              <span className="min-w-0">
                <span className="flex items-center gap-1.5">
                  <span className="font-mono text-[11px] font-bold text-[#EDD500]">
                    {item.yearText}
                  </span>
                  <TeamFlag shortName={item.championShort} size="sm" />
                  <span className="truncate font-bold text-white">{item.champion}</span>
                </span>
                <span className="mt-0.5 flex items-center gap-1 truncate text-[10px] text-slate-400">
                  <span>Runner-up:</span>
                  <TeamFlag shortName={item.runnerUpShort} size="sm" />
                  <span className="truncate">{item.runnerUp}</span>
                </span>
              </span>
              {hasTable && (
                <span className="shrink-0 rounded bg-[#0057FF]/15 px-1.5 py-0.5 text-[9px] font-bold text-[#3378FF]">
                  Table
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function TablesAndRankingsView({ initialSection = "tables", onSelectPlayer }: Props) {
  const [section, setSection] = useState<"tables" | "rankings">(initialSection);
  const [standingKey, setStandingKey] = useState<StandingKey>("ipl");

  const [wtcCycle, setWtcCycle] = useState<string>(WTC_CYCLE_IDS[0]);
  const [iplYear, setIplYear] = useState<number>(IPL_SEASON_YEARS[0]);
  const [bblSeason, setBblSeason] = useState<string>(BBL_SEASON_IDS[0]);
  const [sa20Year, setSa20Year] = useState<string>(SA20_SEASON_IDS[0]);
  const [wplYear, setWplYear] = useState<string>(WPL_SEASON_IDS[0]);

  const [gender, setGender] = useState<RankingGender>("men");
  const [format, setFormat] = useState<RankingFormat>("test");
  const [category, setCategory] = useState<RankingCategory>("batting");

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  const rankingRows = PLAYER_RANKINGS[gender][format][category];
  const maxRating = Math.max(100, ...rankingRows.map((r) => r.rating));

  const activeWtc = WTC_CYCLES[wtcCycle];
  const activeIpl = IPL_SEASONS[iplYear];
  const activeBbl = BBL_SEASONS[bblSeason];
  const activeSa20 = SA20_SEASONS[sa20Year];
  const activeWpl = WPL_SEASONS[wplYear];

  const iplChampionRecords: LeagueChampionRecord[] = IPL_CHAMPIONS.map((item) => ({
    seasonId: String(item.year),
    label: String(item.year),
    yearText: String(item.year),
    champion: item.champion,
    championShort: item.championShort,
    runnerUp: item.runnerUp,
    runnerUpShort: item.runnerUpShort
  }));

  const seasonOptions =
    standingKey === "wtc"
      ? WTC_CYCLE_IDS.map((id) => ({ value: id, label: WTC_CYCLES[id].label }))
      : standingKey === "ipl"
        ? IPL_SEASON_YEARS.map((y) => ({ value: String(y), label: `IPL ${y}` }))
        : standingKey === "bbl"
          ? BBL_SEASON_IDS.map((id) => ({ value: id, label: BBL_SEASONS[id].label }))
          : standingKey === "sa20"
            ? SA20_SEASON_IDS.map((id) => ({ value: id, label: SA20_SEASONS[id].label }))
            : WPL_SEASON_IDS.map((id) => ({ value: id, label: WPL_SEASONS[id].label }));

  const selectedSeasonValue =
    standingKey === "wtc"
      ? wtcCycle
      : standingKey === "ipl"
        ? String(iplYear)
        : standingKey === "bbl"
          ? bblSeason
          : standingKey === "sa20"
            ? sa20Year
            : wplYear;

  const handleSeasonChange = (value: string) => {
    if (standingKey === "wtc") setWtcCycle(value);
    else if (standingKey === "ipl") setIplYear(Number(value));
    else if (standingKey === "bbl") setBblSeason(value);
    else if (standingKey === "sa20") setSa20Year(value);
    else setWplYear(value);
  };

  return (
    <section aria-label="Points tables and international player rankings" className="space-y-4">
      {/* Clean single header on desktop (top navbar already switches Tables / Rankings) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-lg font-extrabold text-white">
            {section === "tables" ? (
              <>
                <Table2 className="h-5 w-5 text-[#0057FF]" />
                Points Tables
              </>
            ) : (
              <>
                <Trophy className="h-5 w-5 text-[#EDD500]" />
                ICC Player Rankings
              </>
            )}
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            {section === "tables"
              ? "Season-by-season official final standings & champions for WTC, IPL, BBL, SA20 & WPL."
              : "Men's & Women's rankings across Test, ODI & T20I formats."}
          </p>
        </div>

        {/* Mobile-only compact switcher since desktop top nav already has Tables & Rankings */}
        <div className="inline-flex rounded-xl bg-[#18202A] p-1 ring-1 ring-white/10 lg:hidden">
          <button
            type="button"
            onClick={() => setSection("tables")}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              section === "tables" ? "bg-[#0057FF] text-white" : "text-slate-400"
            }`}
          >
            Tables
          </button>
          <button
            type="button"
            onClick={() => setSection("rankings")}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              section === "rankings" ? "bg-[#0057FF] text-white" : "text-slate-400"
            }`}
          >
            Rankings
          </button>
        </div>

        <span className="hidden rounded-lg bg-[#18202A] px-2.5 py-1 text-[11px] text-slate-400 ring-1 ring-white/10 sm:inline-block">
          {section === "tables"
            ? standingKey === "wtc" && activeWtc.status === "live"
              ? "Dec 2026 Snapshot · In Progress"
              : "Official Final Standings · Verified"
            : "All Formats · Snapshot"}
        </span>
      </div>

      {/* ================= POINTS TABLES ================= */}
      {section === "tables" && (
        <div className="space-y-4">
          <div className="crex-card rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {STANDING_TABS.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setStandingKey(t.key)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                      standingKey === t.key
                        ? "bg-[#0057FF] text-white shadow-sm shadow-[#0057FF]/30"
                        : "bg-[#0F141A] text-slate-300 ring-1 ring-white/10 hover:text-white"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Single unified Season / Cycle dropdown across ALL leagues */}
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#EDD500]" />
                <label htmlFor="league-season-select" className="text-xs font-semibold text-slate-400">
                  {standingKey === "wtc" ? "Cycle:" : "Season:"}
                </label>
                <select
                  id="league-season-select"
                  value={selectedSeasonValue}
                  onChange={(e) => handleSeasonChange(e.target.value)}
                  className="rounded-xl border border-white/15 bg-[#0F141A] px-3 py-1.5 text-xs font-bold text-white focus:border-[#0057FF] focus:outline-none focus:ring-1 focus:ring-[#0057FF]"
                >
                  {seasonOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* WTC Cycle Table */}
            {standingKey === "wtc" && activeWtc && (
              <div className="space-y-4">
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                    activeWtc.status === "completed"
                      ? "border-[#EDD500]/35 bg-[#EDD500]/[0.07]"
                      : "border-[#00A260]/35 bg-[#00A260]/[0.07]"
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Trophy
                      className={`h-4 w-4 shrink-0 ${
                        activeWtc.status === "completed" ? "text-[#EDD500]" : "text-[#00A260]"
                      }`}
                    />
                    {activeWtc.status === "completed" && activeWtc.champion && activeWtc.runnerUp ? (
                      <>
                        <span className="font-bold text-white">{activeWtc.label} Champion:</span>
                        <span className="inline-flex items-center gap-1.5 font-extrabold text-[#EDD500]">
                          <TeamFlag shortName={activeWtc.championShort!} size="sm" />
                          {activeWtc.champion}
                        </span>
                        <span className="text-slate-400">· Runner-up:</span>
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                          <TeamFlag shortName={activeWtc.runnerUpShort!} size="sm" />
                          {activeWtc.runnerUp}
                        </span>
                      </>
                    ) : (
                      <span className="font-bold text-white">
                        {activeWtc.label} · Current Standings
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-300">{activeWtc.finalSummary}</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left text-xs">
                    <thead className="border-b border-white/10 text-[10px] uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="py-2.5 pr-2">#</th>
                        <th className="py-2.5 pr-3">Team</th>
                        <th className="px-2 py-2.5 text-right">M</th>
                        <th className="px-2 py-2.5 text-right">W</th>
                        <th className="px-2 py-2.5 text-right">L</th>
                        <th className="px-2 py-2.5 text-right">D</th>
                        <th className="px-2 py-2.5 text-right">PTS</th>
                        <th className="pl-2 py-2.5 text-right">PCT%</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {activeWtc.rows.map((row) => (
                        <tr
                          key={`${activeWtc.id}-${row.short}`}
                          className={row.rank <= 2 ? "bg-[#00A260]/[0.06]" : "hover:bg-white/[0.03]"}
                        >
                          <td className="tabular py-3 pr-2 font-bold text-slate-400">{row.rank}</td>
                          <td className="py-3 pr-3">
                            <span className="inline-flex items-center gap-2.5 font-semibold text-white">
                              <TeamFlag shortName={row.short} size="md" />
                              <span>{row.team}</span>
                              {activeWtc.status === "live" && row.rank <= 2 ? (
                                <span className="rounded bg-[#00A260]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#00A260]">
                                  FINAL
                                </span>
                              ) : (
                                <StatusTag tag={row.tag} />
                              )}
                            </span>
                          </td>
                          <td className="tabular px-2 py-3 text-right text-slate-300">{row.matches}</td>
                          <td className="tabular px-2 py-3 text-right font-semibold text-[#00A260]">{row.won}</td>
                          <td className="tabular px-2 py-3 text-right text-[#FF3B30]">{row.lost}</td>
                          <td className="tabular px-2 py-3 text-right text-slate-400">{row.drawn}</td>
                          <td className="tabular px-2 py-3 text-right text-slate-200">{row.points}</td>
                          <td className="tabular pl-2 py-3 text-right font-extrabold text-[#EDD500]">
                            {row.pct.toFixed(2)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* IPL Year-by-Year Table */}
            {standingKey === "ipl" && activeIpl && (
              <LeagueSeasonTable
                season={{
                  id: String(activeIpl.year),
                  label: `IPL ${activeIpl.year}`,
                  champion: activeIpl.champion,
                  championShort: activeIpl.championShort,
                  runnerUp: activeIpl.runnerUp,
                  runnerUpShort: activeIpl.runnerUpShort,
                  finalSummary: activeIpl.finalSummary,
                  rows: activeIpl.rows
                }}
              />
            )}

            {/* BBL Season-by-Season Table */}
            {standingKey === "bbl" && activeBbl && <LeagueSeasonTable season={activeBbl} />}

            {/* SA20 Season-by-Season Table (with Bonus Points) */}
            {standingKey === "sa20" && activeSa20 && (
              <LeagueSeasonTable season={activeSa20} showBonusPoints />
            )}

            {/* WPL Season-by-Season Table */}
            {standingKey === "wpl" && activeWpl && <LeagueSeasonTable season={activeWpl} />}
          </div>

          {/* League-specific Champions & Runners-Up Roll of Honour */}
          {standingKey === "wtc" && (
            <div className="crex-card rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-sm font-extrabold text-white">
                  <Trophy className="h-4 w-4 text-[#EDD500]" />
                  ICC WTC Champions (2019–2025)
                </h2>
                <span className="text-[11px] text-slate-400">
                  3 completed cycles · Click to view final table
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {WTC_CHAMPIONS.map((item) => {
                  const active = wtcCycle === item.cycle;
                  return (
                    <button
                      key={item.cycle}
                      type="button"
                      onClick={() => setWtcCycle(item.cycle)}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                        active
                          ? "border-[#00A260] bg-[#00A260]/15"
                          : "border-white/[0.08] bg-[#0F141A] hover:border-[#0057FF]/60"
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5">
                          <span className="font-mono text-[11px] font-bold text-[#EDD500]">
                            {item.cycle}
                          </span>
                          <TeamFlag shortName={item.championShort} size="sm" />
                          <span className="truncate font-bold text-white">{item.champion}</span>
                        </span>
                        <span className="mt-0.5 flex items-center gap-1 truncate text-[10px] text-slate-400">
                          <span>vs</span>
                          <TeamFlag shortName={item.runnerUpShort} size="sm" />
                          <span className="truncate">{item.runnerUp} · {item.summary}</span>
                        </span>
                      </span>
                      <span className="shrink-0 rounded bg-[#0057FF]/15 px-1.5 py-0.5 text-[9px] font-bold text-[#3378FF]">
                        Table
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {standingKey === "ipl" && (
            <ChampionsGrid
              title="IPL Champions & Runners-Up (2008–2026)"
              subtitle="19 seasons · Click 2019–2026 to jump to table"
              records={iplChampionRecords}
              availableIds={new Set(IPL_SEASON_YEARS.map(String))}
              activeId={String(iplYear)}
              onSelect={(id) => setIplYear(Number(id))}
            />
          )}

          {standingKey === "bbl" && (
            <ChampionsGrid
              title="BBL Champions & Runners-Up (2011–2026)"
              subtitle="15 seasons · Click BBL|12–BBL|15 to jump to table"
              records={BBL_CHAMPIONS}
              availableIds={new Set(BBL_SEASON_IDS)}
              activeId={bblSeason}
              onSelect={setBblSeason}
            />
          )}

          {standingKey === "sa20" && (
            <ChampionsGrid
              title="SA20 Champions & Runners-Up (2023–2026)"
              subtitle="All 4 seasons · Click any season to jump to table"
              records={SA20_CHAMPIONS}
              availableIds={new Set(SA20_SEASON_IDS)}
              activeId={sa20Year}
              onSelect={setSa20Year}
            />
          )}

          {standingKey === "wpl" && (
            <ChampionsGrid
              title="WPL Champions & Runners-Up (2023–2026)"
              subtitle="All 4 seasons · Click any season to jump to table"
              records={WPL_CHAMPIONS}
              availableIds={new Set(WPL_SEASON_IDS)}
              activeId={wplYear}
              onSelect={setWplYear}
            />
          )}
        </div>
      )}

      {/* ================= ICC PLAYER RANKINGS ================= */}
      {section === "rankings" && (
        <div className="crex-card rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Gender */}
            <div className="inline-flex rounded-xl bg-[#0F141A] p-1 ring-1 ring-white/10">
              {(["men", "women"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition ${
                    gender === g ? "bg-[#00A260] text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {g === "men" ? "Men's" : "Women's"}
                </button>
              ))}
            </div>

            {/* Format */}
            <div className="inline-flex rounded-xl bg-[#0F141A] p-1 ring-1 ring-white/10">
              {(
                [
                  { key: "test", label: "Test" },
                  { key: "odi", label: "ODI" },
                  { key: "t20i", label: "T20I" }
                ] as const
              ).map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFormat(f.key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    format === f.key ? "bg-[#0057FF] text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Category */}
            <div className="inline-flex rounded-xl bg-[#0F141A] p-1 ring-1 ring-white/10">
              {(
                [
                  { key: "batting", label: "Batting" },
                  { key: "bowling", label: "Bowling" },
                  { key: "allrounder", label: "All-Rounders" }
                ] as const
              ).map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setCategory(c.key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    category === c.key ? "bg-[#EDD500] text-[#0F141A]" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {rankingRows.map((p) => {
              const barPct = Math.max(20, Math.round((p.rating / maxRating) * 100));
              return (
                <button
                  key={`${p.rank}-${p.name}`}
                  type="button"
                  onClick={() =>
                    onSelectPlayer({
                      name: p.name,
                      teamName: p.team,
                      teamShort: p.short
                    })
                  }
                  className="group flex w-full items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#0F141A] px-3 py-2.5 text-left transition hover:border-[#00A260]/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00A260]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                        p.rank === 1
                          ? "bg-[#EDD500] text-[#0F141A]"
                          : p.rank === 2
                            ? "bg-slate-300 text-slate-950"
                            : p.rank === 3
                              ? "bg-amber-700 text-white"
                              : "bg-[#243040] text-slate-300"
                      }`}
                    >
                      {p.rank}
                    </span>

                    <PlayerAvatar name={p.name} teamShort={p.short} size="sm" />

                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-white group-hover:text-[#00A260]">
                        {p.name}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                        <TeamFlag shortName={p.short} size="sm" />
                        <span>{p.team}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="hidden w-28 sm:block">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#243040]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#0057FF] to-[#00A260]"
                          style={{ width: `${barPct}%` }}
                        />
                      </div>
                    </div>
                    <span className="tabular text-sm font-black text-white">{p.rating}</span>
                    <span className="flex w-7 items-center justify-end text-[11px] font-bold">
                      {p.delta > 0 ? (
                        <span className="inline-flex items-center text-[#00A260]">
                          <ArrowUp className="h-3 w-3" />
                          {p.delta}
                        </span>
                      ) : p.delta < 0 ? (
                        <span className="inline-flex items-center text-[#FF3B30]">
                          <ArrowDown className="h-3 w-3" />
                          {Math.abs(p.delta)}
                        </span>
                      ) : (
                        <Minus className="h-3 w-3 text-slate-600" />
                      )}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
