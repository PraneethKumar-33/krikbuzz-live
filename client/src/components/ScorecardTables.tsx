import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { MatchInfo, Scorecard } from "../types";
import { PlayerAvatar } from "./PlayerAvatar";
import type { SelectedPlayerRef } from "./PlayerModal";

interface Props {
  match: MatchInfo;
  scorecard: Scorecard;
  onSelectPlayer: (player: SelectedPlayerRef) => void;
}

export function ScorecardTables({ match, scorecard, onSelectPlayer }: Props) {
  const [open, setOpen] = useState(false);
  const [viewInn, setViewInn] = useState<1 | 2>(scorecard.currentInnings === 2 ? 2 : 1);

  const inn = viewInn === 2 && scorecard.innings2 ? scorecard.innings2 : scorecard.innings1;
  const batShort = inn.battingTeam === match.teamA ? match.teamAShort : match.teamBShort;
  const bowlShort = inn.bowlingTeam === match.teamA ? match.teamAShort : match.teamBShort;

  return (
    <section className="crex-card rounded-2xl">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-bold text-white transition hover:bg-slate-800/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-2xl"
      >
        <span>Full Scorecard</span>
        <span className="flex items-center gap-2 text-xs font-normal text-slate-400">
          {inn.battingTeam} {inn.runs}/{inn.wickets}
          {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </span>
      </button>

      {open && (
        <div className="border-t border-slate-800 p-4 space-y-4">
          {scorecard.innings2 && (
            <div className="flex flex-wrap gap-2">
              {([1, 2] as const).map((n) => {
                const label =
                  n === 1 ? scorecard.innings1.battingTeam : scorecard.innings2!.battingTeam;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setViewInn(n)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      viewInn === n
                        ? "bg-emerald-500 text-slate-950"
                        : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    Inn {n}: {label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Batting table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[380px] text-left text-xs">
              <thead className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="py-2 pr-2">Batter</th>
                  <th className="px-2 py-2 text-right">R</th>
                  <th className="px-2 py-2 text-right">B</th>
                  <th className="px-2 py-2 text-right">4s</th>
                  <th className="px-2 py-2 text-right">6s</th>
                  <th className="pl-2 py-2 text-right">SR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {inn.batters.map((b) => (
                  <tr key={b.name} className={b.onStrike ? "bg-emerald-500/5" : ""}>
                    <td className="py-2 pr-2">
                      <button
                        type="button"
                        onClick={() =>
                          onSelectPlayer({
                            name: b.name,
                            teamName: inn.battingTeam,
                            teamShort: batShort
                          })
                        }
                        className="group flex items-center gap-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-md"
                      >
                        <PlayerAvatar name={b.name} teamShort={batShort} size="xs" />
                        <span>
                          <span className="block font-semibold text-slate-100 group-hover:text-emerald-300 group-hover:underline">
                            {b.name}
                            {b.onStrike && <span className="ml-1 text-emerald-400">*</span>}
                          </span>
                          <span className="block text-[10px] text-slate-500">{b.dismissal}</span>
                        </span>
                      </button>
                    </td>
                    <td className="tabular px-2 py-2 text-right font-bold text-white">{b.runs}</td>
                    <td className="tabular px-2 py-2 text-right text-slate-300">{b.balls}</td>
                    <td className="tabular px-2 py-2 text-right text-slate-300">{b.fours}</td>
                    <td className="tabular px-2 py-2 text-right text-slate-300">{b.sixes}</td>
                    <td className="tabular pl-2 py-2 text-right text-slate-400">{b.strikeRate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] text-slate-400">
              <span>
                Extras: <strong className="text-slate-200">{inn.extras.total}</strong> (wd{" "}
                {inn.extras.wides}, nb {inn.extras.noBalls}, b {inn.extras.byes}, lb{" "}
                {inn.extras.legByes})
              </span>
              <span className="tabular">
                Total: <strong className="text-white">{inn.runs}/{inn.wickets}</strong> ({inn.overs} ov)
              </span>
            </div>
          </div>

          {/* Bowling table */}
          <div className="overflow-x-auto border-t border-slate-800 pt-3">
            <table className="w-full min-w-[340px] text-left text-xs">
              <thead className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="py-2 pr-2">Bowler</th>
                  <th className="px-2 py-2 text-right">O</th>
                  <th className="px-2 py-2 text-right">R</th>
                  <th className="px-2 py-2 text-right">W</th>
                  <th className="pl-2 py-2 text-right">Econ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {inn.bowlers.map((bw) => (
                  <tr key={bw.name}>
                    <td className="py-2 pr-2">
                      <button
                        type="button"
                        onClick={() =>
                          onSelectPlayer({
                            name: bw.name,
                            teamName: inn.bowlingTeam,
                            teamShort: bowlShort
                          })
                        }
                        className="group flex items-center gap-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-md"
                      >
                        <PlayerAvatar name={bw.name} teamShort={bowlShort} size="xs" />
                        <span className="font-semibold text-slate-100 group-hover:text-sky-300 group-hover:underline">
                          {bw.name}
                        </span>
                      </button>
                    </td>
                    <td className="tabular px-2 py-2 text-right text-slate-300">{bw.overs}</td>
                    <td className="tabular px-2 py-2 text-right text-slate-300">{bw.runs}</td>
                    <td className="tabular px-2 py-2 text-right font-bold text-emerald-300">
                      {bw.wickets}
                    </td>
                    <td className="tabular pl-2 py-2 text-right text-slate-400">{bw.economy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
