import { Flame, Sparkles, Trophy } from "lucide-react";
import { getTeamColor } from "../lib/flags";
import { chipColorClass } from "../lib/format";
import { TeamFlag } from "./TeamFlag";
import type { InningsSummary, MatchInfo, Scorecard } from "../types";

interface Props {
  match: MatchInfo;
  scorecard: Scorecard;
  inningsSummaries: InningsSummary[];
}

export function ScoreboardCard({ match, scorecard, inningsSummaries }: Props) {
  const active = scorecard.activeInnings;
  const striker = active.batters.find((b) => b.name === active.currentStriker);
  const nonStriker = active.batters.find((b) => b.name === active.currentNonStriker);
  const bowler = active.bowlers.find((b) => b.name === active.currentBowler);

  const batShort =
    active.battingTeam === match.teamA ? match.teamAShort : match.teamBShort;
  const bowlShort =
    active.bowlingTeam === match.teamA ? match.teamAShort : match.teamBShort;

  const wp = scorecard.winProbability;
  const colorA = getTeamColor(wp.teamAShort);
  const colorB = getTeamColor(wp.teamBShort);

  const statusLabel =
    scorecard.status === "toss"
      ? "COIN TOSS"
      : scorecard.status === "team_declaration"
        ? "PLAYING XI ANNOUNCED"
        : scorecard.status === "innings_break"
          ? "INNINGS BREAK"
          : scorecard.status === "completed"
            ? "FINAL"
            : `LIVE · INN ${scorecard.currentInnings}`;

  return (
    <section
      aria-label="Live scoreboard"
      className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-gradient-to-br from-stadium-850 via-stadium-900 to-stadium-950 p-4 shadow-xl shadow-black/40 sm:p-5"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-500/0 via-emerald-400/80 to-sky-400/0" />

      {/* Match Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse-dot" />
            {statusLabel}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              match.category === "women"
                ? "bg-fuchsia-500/15 text-fuchsia-300 ring-1 ring-fuchsia-500/30"
                : "bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/30"
            }`}
          >
            {match.category === "women" ? "Women's T20I" : "Men's T20I"}
          </span>
          <span className="truncate">{match.context?.seriesLabel || match.venue}</span>
        </div>
        <span className="font-mono text-[11px] text-slate-500">
          {scorecard.oversPerInnings} OV · Loop #{scorecard.loopNumber} · Seq #{scorecard.lastSeq}
        </span>
      </div>

      {/* Main Scoreline */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <TeamFlag shortName={batShort} size="lg" />
            <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs font-bold tracking-wide text-slate-200 ring-1 ring-slate-700">
              {batShort}
            </span>
            <h1 className="text-base font-semibold text-slate-100 sm:text-lg">
              {active.battingTeam}
            </h1>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              vs <TeamFlag shortName={bowlShort} size="sm" /> {bowlShort}
            </span>
          </div>

          <div className="mt-1.5 flex items-baseline gap-3">
            <span className="tabular text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              {scorecard.runs}
              <span className="text-slate-400">/</span>
              {scorecard.wickets}
            </span>
            <span className="tabular text-lg font-semibold text-slate-300">
              ({scorecard.overs}
              <span className="text-xs font-normal text-slate-500">
                /{scorecard.oversPerInnings}
              </span>
              )
            </span>
          </div>
        </div>

        {/* Rates */}
        <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-stadium-800/80 px-3 py-1.5 ring-1 ring-slate-700/80">
              <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                CRR
              </div>
              <div className="tabular text-sm font-bold text-emerald-300">
                {scorecard.runRate.toFixed(2)}
              </div>
            </div>
            {scorecard.requiredRunRate !== null && !scorecard.resultText && (
              <div className="rounded-xl bg-amber-500/10 px-3 py-1.5 ring-1 ring-amber-500/30">
                <div className="text-[10px] font-medium uppercase tracking-wider text-amber-300/80">
                  RRR
                </div>
                <div className="tabular text-sm font-bold text-amber-300">
                  {scorecard.requiredRunRate.toFixed(2)}
                </div>
              </div>
            )}
          </div>

          {scorecard.innings2 && scorecard.target !== null && (
            <p className="text-xs text-slate-400">
              {scorecard.innings1.battingTeam}:{" "}
              <span className="tabular font-semibold text-slate-200">
                {scorecard.innings1.runs}/{scorecard.innings1.wickets}
              </span>{" "}
              ({scorecard.innings1.overs}) · Target{" "}
              <span className="tabular font-semibold text-amber-300">{scorecard.target}</span>
            </p>
          )}
        </div>
      </div>

      {/* Live Win Probability Bar */}
      <div className="mt-4 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className={`inline-flex items-center gap-1.5 tabular font-bold ${colorA.text}`}>
            <TeamFlag shortName={wp.teamAShort} size="sm" /> {wp.teamAShort} {wp.teamAPct}%
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Live Win Probability
          </span>
          <span className={`inline-flex items-center gap-1.5 tabular font-bold ${colorB.text}`}>
            {wp.teamBPct}% {wp.teamBShort} <TeamFlag shortName={wp.teamBShort} size="sm" />
          </span>
        </div>
        <div className="mt-1.5 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className={`${colorA.bar} h-full transition-all duration-700 ease-out`}
            style={{ width: `${wp.teamAPct}%` }}
          />
          <div
            className={`${colorB.bar} h-full transition-all duration-700 ease-out`}
            style={{ width: `${wp.teamBPct}%` }}
          />
        </div>
        <div className="mt-1 text-center text-[10px] text-slate-400">{wp.note}</div>
      </div>

      {/* Chase / Result Banner */}
      {scorecard.resultText ? (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-500/15 px-3 py-2 text-sm font-semibold text-emerald-200 ring-1 ring-emerald-500/30">
          <Trophy className="h-4 w-4 shrink-0 text-amber-300" />
          <span>{scorecard.resultText} — next toss &amp; match start shortly!</span>
        </div>
      ) : scorecard.target !== null && scorecard.runsNeeded !== null && scorecard.ballsRemaining !== null ? (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-sky-500/10 px-3 py-2 text-xs font-medium text-sky-200 ring-1 ring-sky-500/25 sm:text-sm">
          <Flame className="h-4 w-4 shrink-0 text-amber-400" />
          <span>
            {active.battingTeam} needs{" "}
            <strong className="tabular text-white">{scorecard.runsNeeded}</strong> runs from{" "}
            <strong className="tabular text-white">{scorecard.ballsRemaining}</strong> legal balls
          </span>
        </div>
      ) : null}

      {/* Batters & Bowler strip */}
      <div className="mt-4 grid grid-cols-1 gap-2 rounded-xl bg-slate-900/70 p-3 ring-1 ring-slate-800/80 sm:grid-cols-2">
        <div className="space-y-1.5 text-xs">
          {[striker, nonStriker].map(
            (b, i) =>
              b && (
                <div key={b.name} className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium text-slate-200">
                    {b.name}
                    {b.onStrike && (
                      <span className="ml-1 font-bold text-emerald-400" aria-label="on strike">
                        *
                      </span>
                    )}
                    {i === 0 && !b.onStrike && striker?.out && (
                      <span className="ml-1 text-[10px] text-red-400">(out)</span>
                    )}
                  </span>
                  <span className="tabular shrink-0 text-slate-300">
                    <strong className="text-white">{b.runs}</strong> ({b.balls})
                    <span className="ml-2 text-[11px] text-slate-500">SR {b.strikeRate}</span>
                  </span>
                </div>
              )
          )}
        </div>

        <div className="flex flex-col justify-center border-t border-slate-800/80 pt-2 text-xs sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
          {bowler ? (
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-slate-500">Bowler</span>
                <div className="font-medium text-slate-200">{bowler.name}</div>
              </div>
              <div className="tabular text-right">
                <span className="font-bold text-white">
                  {bowler.wickets}/{bowler.runs}
                </span>
                <span className="ml-1.5 text-slate-400">({bowler.overs})</span>
                <div className="text-[11px] text-slate-500">Econ {bowler.economy}</div>
              </div>
            </div>
          ) : (
            <span className="text-slate-500">Waiting for next delivery...</span>
          )}
        </div>
      </div>

      {/* This over ball chips */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Over{" "}
          {!scorecard.currentOverStarted && scorecard.currentOverBalls.length > 0
            ? Math.max(1, scorecard.currentOver - 1)
            : scorecard.currentOver}
          :
        </span>
        {scorecard.currentOverBalls.length === 0 ? (
          <span className="text-xs text-slate-500">First ball coming up...</span>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            {scorecard.currentOverBalls.map((c) => (
              <span
                key={c.seq}
                className={`tabular inline-flex h-7 min-w-[28px] items-center justify-center rounded-full border px-1.5 text-xs font-semibold ${chipColorClass(c.label, c.isWicket)}`}
              >
                {c.label}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* G2: AI Innings Summaries */}
      {inningsSummaries.length > 0 && (
        <div className="mt-4 space-y-2">
          {inningsSummaries.map((sum) => (
            <div
              key={sum.innings}
              className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  Innings {sum.innings} Summary · {sum.battingTeam} {sum.score}/{sum.wickets} ({sum.overs})
                </span>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                  {sum.source === "ai" ? "AI" : "Auto"}
                </span>
              </div>
              <ul className="mt-2 space-y-1 text-xs text-slate-300">
                {sum.highlights.map((h, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="font-mono text-amber-400">0{idx + 1}</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
