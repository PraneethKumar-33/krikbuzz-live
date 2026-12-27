import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Minus, Table2, Trophy } from "lucide-react";
import {
  LEAGUE_TABLES,
  PLAYER_RANKINGS,
  WTC_TABLE,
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

function FormDot({ result }: { result: "W" | "L" | "D" }) {
  const cls =
    result === "W"
      ? "bg-emerald-500/20 text-emerald-300 ring-emerald-500/40"
      : result === "L"
        ? "bg-red-500/20 text-red-300 ring-red-500/40"
        : "bg-slate-700 text-slate-300 ring-slate-600";
  return (
    <span
      className={`inline-flex h-5 w-5 items-center justify-center rounded-md text-[9px] font-bold ring-1 ${cls}`}
    >
      {result}
    </span>
  );
}

export function TablesAndRankingsView({ initialSection = "tables", onSelectPlayer }: Props) {
  const [section, setSection] = useState<"tables" | "rankings">(initialSection);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);
  const [standingKey, setStandingKey] = useState<StandingKey>("wtc");
  const [gender, setGender] = useState<RankingGender>("men");
  const [format, setFormat] = useState<RankingFormat>("test");
  const [category, setCategory] = useState<RankingCategory>("batting");

  const rankingRows = PLAYER_RANKINGS[gender][format][category];
  const maxRating = Math.max(100, ...rankingRows.map((r) => r.rating));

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
              ? "WTC, IPL, BBL, SA20 & WPL championship standings."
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
          All Formats · Demo Snapshot
        </span>
      </div>

      {/* ================= POINTS TABLES ================= */}
      {section === "tables" && (
        <div className="crex-card rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {STANDING_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setStandingKey(t.key)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                  standingKey === t.key
                    ? "bg-sky-500 text-slate-950 shadow-sm shadow-sky-500/30"
                    : "bg-slate-900 text-slate-300 ring-1 ring-slate-800 hover:bg-slate-800"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {standingKey === "wtc" ? (
            <>
              <div>
                <h2 className="text-base font-extrabold text-white">
                  ICC World Test Championship Standings
                </h2>
                <p className="text-xs text-slate-400">
                  Top 2 teams qualify for the WTC Final · Ranked by Points Percentage (PCT%)
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-left text-xs">
                  <thead className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="py-2.5 pr-2">#</th>
                      <th className="py-2.5 pr-3">Team</th>
                      <th className="px-2 py-2.5 text-right">M</th>
                      <th className="px-2 py-2.5 text-right">W</th>
                      <th className="px-2 py-2.5 text-right">L</th>
                      <th className="px-2 py-2.5 text-right">D</th>
                      <th className="px-2 py-2.5 text-right">PTS</th>
                      <th className="px-2 py-2.5 text-right">PCT%</th>
                      <th className="pl-3 py-2.5 text-right">Form</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {WTC_TABLE.map((row) => (
                      <tr
                        key={row.short}
                        className={row.rank <= 2 ? "bg-emerald-500/[0.05]" : "hover:bg-slate-800/30"}
                      >
                        <td className="tabular py-3 pr-2 font-bold text-slate-400">{row.rank}</td>
                        <td className="py-3 pr-3">
                          <span className="inline-flex items-center gap-2.5 font-semibold text-white">
                            <TeamFlag shortName={row.short} size="md" />
                            <span>{row.team}</span>
                            {row.rank <= 2 && (
                              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                                FINAL
                              </span>
                            )}
                          </span>
                        </td>
                        <td className="tabular px-2 py-3 text-right text-slate-300">{row.matches}</td>
                        <td className="tabular px-2 py-3 text-right text-emerald-300 font-semibold">{row.won}</td>
                        <td className="tabular px-2 py-3 text-right text-red-300">{row.lost}</td>
                        <td className="tabular px-2 py-3 text-right text-slate-400">{row.drawn}</td>
                        <td className="tabular px-2 py-3 text-right text-slate-200">{row.points}</td>
                        <td className="tabular px-2 py-3 text-right font-extrabold text-amber-300">
                          {row.pct.toFixed(2)}%
                        </td>
                        <td className="pl-3 py-3 text-right">
                          <div className="inline-flex gap-1">
                            {row.form.map((f, i) => (
                              <FormDot key={i} result={f} />
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            (() => {
              const league = LEAGUE_TABLES[standingKey];
              return (
                <>
                  <div>
                    <h2 className="text-base font-extrabold text-white">{league.title}</h2>
                    <p className="text-xs text-slate-400">{league.subtitle}</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[620px] text-left text-xs">
                      <thead className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
                        <tr>
                          <th className="py-2.5 pr-2">#</th>
                          <th className="py-2.5 pr-3">Team</th>
                          <th className="px-2 py-2.5 text-right">M</th>
                          <th className="px-2 py-2.5 text-right">W</th>
                          <th className="px-2 py-2.5 text-right">L</th>
                          <th className="px-2 py-2.5 text-right">NR</th>
                          <th className="px-2 py-2.5 text-right">NRR</th>
                          <th className="px-2 py-2.5 text-right">PTS</th>
                          <th className="pl-3 py-2.5 text-right">Form</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {league.rows.map((row) => (
                          <tr
                            key={row.short}
                            className={
                              row.rank <= league.qualifyTop
                                ? "bg-emerald-500/[0.04]"
                                : "hover:bg-slate-800/30"
                            }
                          >
                            <td className="tabular py-3 pr-2 font-bold text-slate-400">
                              {row.rank}
                            </td>
                            <td className="py-3 pr-3">
                              <span className="inline-flex items-center gap-2.5 font-semibold text-white">
                                <TeamFlag shortName={row.short} size="md" />
                                <span>{row.team}</span>
                                {row.qualified && (
                                  <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                                    Q
                                  </span>
                                )}
                              </span>
                            </td>
                            <td className="tabular px-2 py-3 text-right text-slate-300">
                              {row.matches}
                            </td>
                            <td className="tabular px-2 py-3 text-right font-semibold text-emerald-300">
                              {row.won}
                            </td>
                            <td className="tabular px-2 py-3 text-right text-red-300">{row.lost}</td>
                            <td className="tabular px-2 py-3 text-right text-slate-400">{row.nr}</td>
                            <td
                              className={`tabular px-2 py-3 text-right font-mono text-[11px] ${
                                row.nrr.startsWith("+") ? "text-emerald-300" : "text-rose-300"
                              }`}
                            >
                              {row.nrr}
                            </td>
                            <td className="tabular px-2 py-3 text-right text-sm font-extrabold text-white">
                              {row.points}
                            </td>
                            <td className="pl-3 py-3 text-right">
                              <div className="inline-flex gap-1">
                                {row.form.map((f, i) => (
                                  <FormDot key={i} result={f} />
                                ))}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              );
            })()
          )}
        </div>
      )}

      {/* ================= ICC PLAYER RANKINGS ================= */}
      {section === "rankings" && (
        <div className="crex-card rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Gender */}
            <div className="inline-flex rounded-xl bg-slate-950 p-1 ring-1 ring-slate-800">
              {(["men", "women"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition ${
                    gender === g ? "bg-emerald-500 text-slate-950" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {g === "men" ? "Men's" : "Women's"}
                </button>
              ))}
            </div>

            {/* Format */}
            <div className="inline-flex rounded-xl bg-slate-950 p-1 ring-1 ring-slate-800">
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
                    format === f.key ? "bg-sky-500 text-slate-950" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Category */}
            <div className="inline-flex rounded-xl bg-slate-950 p-1 ring-1 ring-slate-800">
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
                    category === c.key ? "bg-amber-400 text-slate-950" : "text-slate-400 hover:text-white"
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
                  className="group flex w-full items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-stadium-850/70 px-3 py-2.5 text-left transition hover:border-emerald-500/40 hover:bg-slate-800/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                        p.rank === 1
                          ? "bg-amber-400 text-slate-950"
                          : p.rank === 2
                            ? "bg-slate-300 text-slate-950"
                            : p.rank === 3
                              ? "bg-amber-700 text-white"
                              : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {p.rank}
                    </span>

                    <PlayerAvatar name={p.name} teamShort={p.short} size="sm" />

                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-white group-hover:text-emerald-300">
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
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-400"
                          style={{ width: `${barPct}%` }}
                        />
                      </div>
                    </div>
                    <span className="tabular text-sm font-black text-white">{p.rating}</span>
                    <span className="flex w-7 items-center justify-end text-[11px] font-bold">
                      {p.delta > 0 ? (
                        <span className="inline-flex items-center text-emerald-400">
                          <ArrowUp className="h-3 w-3" />
                          {p.delta}
                        </span>
                      ) : p.delta < 0 ? (
                        <span className="inline-flex items-center text-rose-400">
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
