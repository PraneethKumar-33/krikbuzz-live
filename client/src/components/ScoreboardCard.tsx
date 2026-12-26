import { Flame, Sparkles, Trophy } from "lucide-react";
import { getTeamColor } from "../lib/flags";
import { chipColorClass } from "../lib/format";
import type { Ball, InningsSummary, MatchInfo, Scorecard } from "../types";
import {
  BallEventOverlay,
  BallSpotlightOrb,
  type BallEventBanner
} from "./BallEventOverlay";
import { PlayerAvatar } from "./PlayerAvatar";
import type { SelectedPlayerRef } from "./PlayerModal";
import { TeamFlag } from "./TeamFlag";

interface Props {
  match: MatchInfo;
  scorecard: Scorecard;
  inningsSummaries: InningsSummary[];
  latestBall: Ball | null;
  eventBanner: BallEventBanner | null;
  onSelectPlayer: (player: SelectedPlayerRef) => void;
}

export function ScoreboardCard({
  match,
  scorecard,
  inningsSummaries,
  latestBall,
  eventBanner,
  onSelectPlayer
}: Props) {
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

  const projectedScore =
    scorecard.currentInnings === 1 && scorecard.legalBalls >= 3
      ? Math.round(scorecard.runRate * scorecard.oversPerInnings)
      : null;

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

  // Over-by-over Manhattan chart data
  const overs = active.oversBreakdown;
  const maxOverRuns = Math.max(12, ...overs.map((o) => o.runs));

  return (
    <section
      aria-label="Live scoreboard"
      className="crex-card relative overflow-hidden rounded-2xl p-4 sm:p-5"
    >
      {/* Dramatic CREX-style SIX / FOUR / WICKET overlay */}
      <BallEventOverlay event={eventBanner} />

      {/* Top glow edge */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#00A260]/0 via-[#00A260] to-[#0057FF]/0" />

      {/* Match Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-bold ring-1 ${
              scorecard.status === "live"
                ? "bg-[#FF3B30]/15 text-[#FF3B30] ring-[#FF3B30]/40"
                : "bg-[#00A260]/15 text-[#00A260] ring-[#00A260]/40"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full animate-pulse-dot ${
                scorecard.status === "live" ? "bg-[#FF3B30]" : "bg-[#00A260]"
              }`}
            />
            {statusLabel}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1 ${
              match.format === "test"
                ? "bg-amber-500/15 text-amber-300 ring-amber-500/30"
                : match.format === "odi"
                  ? "bg-indigo-500/15 text-indigo-300 ring-indigo-500/30"
                  : match.format === "ipl"
                    ? "bg-blue-500/15 text-blue-300 ring-blue-500/30"
                    : match.format === "bbl"
                      ? "bg-pink-500/15 text-pink-300 ring-pink-500/30"
                      : match.format === "sa20"
                        ? "bg-orange-500/15 text-orange-300 ring-orange-500/30"
                        : match.category === "women"
                          ? "bg-fuchsia-500/15 text-fuchsia-300 ring-fuchsia-500/30"
                          : "bg-sky-500/15 text-sky-300 ring-sky-500/30"
            }`}
          >
            {match.context?.formatLabel || (match.category === "women" ? "Women's T20I" : "Men's T20I")}
          </span>
          <span className="truncate">{match.context?.seriesLabel || match.venue}</span>
        </div>
        <span className="font-mono text-[11px] text-slate-500">
          {scorecard.oversPerInnings} OV · #{scorecard.lastSeq}
        </span>
      </div>

      {/* Main Scoreline + CREX Live Spotlight Orb */}
      <div className="mt-4 flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <TeamFlag shortName={batShort} size="lg" />
            <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs font-bold tracking-wide text-slate-200 ring-1 ring-slate-700">
              {batShort}
            </span>
            <h1 className="truncate text-base font-bold text-white sm:text-lg">
              {active.battingTeam}
            </h1>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              vs <TeamFlag shortName={bowlShort} size="sm" /> {bowlShort}
            </span>
          </div>

          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="tabular text-4xl font-black tracking-tight text-white sm:text-5xl">
              {scorecard.runs}
              <span className="text-slate-500">/</span>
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

          {/* Rates row */}
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800/80 px-2.5 py-1 ring-1 ring-slate-700/70">
              <span className="text-[10px] font-semibold text-slate-400">CRR</span>
              <strong className="tabular text-emerald-300">{scorecard.runRate.toFixed(2)}</strong>
            </span>
            {projectedScore !== null && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/10 px-2.5 py-1 ring-1 ring-sky-500/25">
                <span className="text-[10px] font-semibold text-sky-300/80">PROJ</span>
                <strong className="tabular text-sky-200">{projectedScore}</strong>
              </span>
            )}
            {scorecard.requiredRunRate !== null && !scorecard.resultText && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/10 px-2.5 py-1 ring-1 ring-amber-500/30">
                <span className="text-[10px] font-semibold text-amber-300/80">RRR</span>
                <strong className="tabular text-amber-300">
                  {scorecard.requiredRunRate.toFixed(2)}
                </strong>
              </span>
            )}
            {scorecard.innings2 && scorecard.target !== null && (
              <span className="text-[11px] text-slate-400">
                {scorecard.innings1.battingTeam}{" "}
                <strong className="tabular text-slate-200">
                  {scorecard.innings1.runs}/{scorecard.innings1.wickets}
                </strong>{" "}
                · Target <strong className="tabular text-amber-300">{scorecard.target}</strong>
              </span>
            )}
          </div>
        </div>

        {/* Iconic CREX Ball Outcome Spotlight Orb */}
        <BallSpotlightOrb ball={latestBall} />
      </div>

      {/* Live Win Probability Bar */}
      <div className="mt-4 rounded-xl border border-slate-800/80 bg-slate-950/65 p-3">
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

      {/* Batters & Bowler strip WITH clickable Player Avatars */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl bg-slate-900/75 p-3 ring-1 ring-slate-800/80 sm:grid-cols-2">
        <div className="space-y-2 text-xs">
          {[striker, nonStriker].map(
            (b, i) =>
              b && (
                <button
                  key={b.name}
                  type="button"
                  onClick={() =>
                    onSelectPlayer({
                      name: b.name,
                      teamName: active.battingTeam,
                      teamShort: batShort
                    })
                  }
                  className="group flex w-full items-center justify-between gap-2 rounded-lg p-1 text-left transition hover:bg-slate-800/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <PlayerAvatar name={b.name} teamShort={batShort} size="sm" />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-slate-100 group-hover:text-emerald-300">
                        {b.name}
                        {b.onStrike && (
                          <span className="ml-1 font-bold text-emerald-400" aria-label="on strike">
                            *
                          </span>
                        )}
                      </span>
                      <span className="block text-[10px] text-slate-500">
                        {b.fours}×4 · {b.sixes}×6 · SR {b.strikeRate}
                        {i === 0 && !b.onStrike && striker?.out ? " · out" : ""}
                      </span>
                    </span>
                  </span>
                  <span className="tabular shrink-0 text-right">
                    <strong className="text-sm text-white">{b.runs}</strong>
                    <span className="ml-1 text-[11px] text-slate-400">({b.balls})</span>
                  </span>
                </button>
              )
          )}
        </div>

        <div className="flex flex-col justify-center border-t border-slate-800/80 pt-2 text-xs sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
          {bowler ? (
            <button
              type="button"
              onClick={() =>
                onSelectPlayer({
                  name: bowler.name,
                  teamName: active.bowlingTeam,
                  teamShort: bowlShort
                })
              }
              className="group flex w-full items-center justify-between gap-2 rounded-lg p-1 text-left transition hover:bg-slate-800/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <PlayerAvatar name={bowler.name} teamShort={bowlShort} size="sm" />
                <div className="min-w-0">
                  <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">
                    Bowling
                  </span>
                  <div className="truncate font-semibold text-slate-100 group-hover:text-sky-300">
                    {bowler.name}
                  </div>
                </div>
              </div>
              <div className="tabular shrink-0 text-right">
                <span className="text-sm font-bold text-white">
                  {bowler.wickets}/{bowler.runs}
                </span>
                <span className="ml-1 text-[11px] text-slate-400">({bowler.overs})</span>
                <div className="text-[10px] text-slate-500">Econ {bowler.economy}</div>
              </div>
            </button>
          ) : (
            <span className="text-slate-500">Waiting for next delivery...</span>
          )}
        </div>
      </div>

      {/* This over ball chips + mini Manhattan Over Run Chart */}
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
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

        {/* Mini Over-by-Over Runs Chart */}
        {overs.length > 0 && (
          <div className="flex items-end gap-1.5 rounded-lg bg-slate-950/60 px-2.5 py-1.5 ring-1 ring-slate-800/80" aria-label="Over by over runs chart">
            <span className="mr-1 self-center text-[9px] font-bold uppercase tracking-wider text-slate-500">
              Overs
            </span>
            {overs.map((ov) => {
              const hPct = Math.max(14, Math.round((ov.runs / maxOverRuns) * 100));
              return (
                <div
                  key={ov.over}
                  title={`Over ${ov.over}: ${ov.runs} runs, ${ov.wickets} wkt (${ov.bowler})`}
                  className="flex flex-col items-center gap-0.5"
                >
                  <div className="flex h-7 w-4 items-end justify-center relative">
                    {ov.wickets > 0 && (
                      <span className="absolute -top-1.5 h-1.5 w-1.5 rounded-full bg-[#FF3B30] ring-1 ring-[#FF6259]" />
                    )}
                    <div
                      className={`w-3 rounded-t-sm transition-all duration-500 ${
                        ov.runs >= 11
                          ? "bg-[#B6FF2E]"
                          : ov.runs >= 6
                            ? "bg-[#EDD500]"
                            : "bg-[#00A260]/70"
                      }`}
                      style={{ height: `${hPct}%` }}
                    />
                  </div>
                  <span className="tabular text-[8px] text-slate-500">{ov.over}</span>
                </div>
              );
            })}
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
