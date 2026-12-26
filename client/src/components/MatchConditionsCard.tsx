import { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Cloud,
  CloudMoon,
  Coins,
  Droplets,
  MapPin,
  Sun,
  Users,
  Wind
} from "lucide-react";
import { PlayerAvatar } from "./PlayerAvatar";
import type { SelectedPlayerRef } from "./PlayerModal";
import { TeamFlag } from "./TeamFlag";
import type { MatchInfo, PlayerProfile, Scorecard } from "../types";

interface Props {
  match: MatchInfo;
  scorecard: Scorecard;
  onSelectPlayer: (player: SelectedPlayerRef) => void;
}

function WeatherGlyph({ icon }: { icon: string }) {
  if (icon === "sun") return <Sun className="h-4 w-4 text-amber-300" />;
  if (icon === "cloud") return <Cloud className="h-4 w-4 text-sky-300" />;
  if (icon === "wind") return <Wind className="h-4 w-4 text-cyan-300" />;
  return <CloudMoon className="h-4 w-4 text-indigo-300" />;
}

function roleBadgeClass(role: PlayerProfile["role"]): string {
  if (role === "WK") return "bg-amber-500/15 text-amber-300";
  if (role === "AR") return "bg-emerald-500/15 text-emerald-300";
  if (role === "BOWL") return "bg-sky-500/15 text-sky-300";
  return "bg-slate-800 text-slate-300";
}

export function MatchConditionsCard({ match, scorecard, onSelectPlayer }: Props) {
  const isPreMatch = scorecard.status === "toss" || scorecard.status === "team_declaration";
  const [xiOpen, setXiOpen] = useState(isPreMatch);

  useEffect(() => {
    if (isPreMatch) setXiOpen(true);
  }, [isPreMatch]);

  const { toss, weather, attendance } = scorecard;
  if (!toss && !weather && !attendance) return null;

  return (
    <section
      aria-label="Match conditions, toss, venue and playing XI"
      className="rounded-2xl border border-slate-800/90 bg-stadium-900/90 p-4 shadow-lg shadow-black/30 space-y-3"
    >
      {/* Toss Result Strip */}
      {toss && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs ${
            scorecard.status === "toss"
              ? "border-amber-400/60 bg-amber-500/15 text-amber-100 ring-1 ring-amber-400/30"
              : "border-amber-500/25 bg-amber-500/[0.06] text-amber-200"
          }`}
        >
          <div className="flex items-center gap-2">
            <Coins className="h-4 w-4 shrink-0 text-amber-300" />
            <span className="inline-flex flex-wrap items-center gap-1.5">
              <strong className="text-white">Toss:</strong>
              <TeamFlag shortName={toss.winnerShort} size="sm" />
              <span>{toss.summary}</span>
            </span>
          </div>
          <span className="rounded-full bg-slate-900/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
            Called {toss.call}
          </span>
        </div>
      )}

      {/* Venue, Audience Capacity & Weather grid */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {/* Venue + Attendance */}
        {attendance && (
          <div className="rounded-xl border border-slate-800/80 bg-stadium-850/70 p-3 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-semibold text-slate-100">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span className="truncate">{attendance.venue}</span>
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">{attendance.city}</div>
              </div>
              <span className="shrink-0 rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300 tabular">
                {attendance.fillPercent}% full
              </span>
            </div>

            <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-1 text-slate-400">
                <Users className="h-3 w-3" /> Attendance
              </span>
              <span className="tabular font-semibold">
                {attendance.attendance.toLocaleString("en-IN")}{" "}
                <span className="font-normal text-slate-500">
                  / {attendance.capacity.toLocaleString("en-IN")}
                </span>
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-400 transition-all duration-700"
                style={{ width: `${Math.min(100, attendance.fillPercent)}%` }}
              />
            </div>
          </div>
        )}

        {/* Weather & Pitch */}
        {weather && (
          <div className="rounded-xl border border-slate-800/80 bg-stadium-850/70 p-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold text-slate-100">
                <WeatherGlyph icon={weather.icon} />
                <span>{weather.condition}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="tabular text-sm font-extrabold text-white">
                  {weather.tempC}°C
                </span>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] uppercase text-slate-400">
                  Sim
                </span>
              </div>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-1">
                <Droplets className="h-3 w-3 text-sky-400" /> {weather.humidityPct}% humidity
              </span>
              <span className="inline-flex items-center gap-1">
                <Wind className="h-3 w-3 text-cyan-400" /> {weather.windKph} km/h {weather.windDir}
              </span>
              <span className="rounded bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-medium text-sky-300">
                Dew: {weather.dewFactor}
              </span>
            </div>

            <p className="mt-1.5 text-[11px] leading-snug text-slate-400">
              {weather.pitchReport}
            </p>
          </div>
        )}
      </div>

      {/* Expandable Team Declaration (Playing XI) */}
      {(scorecard.teamAXI.length > 0 || scorecard.teamBXI.length > 0) && (
        <div
          className={`rounded-xl border transition ${
            scorecard.status === "team_declaration"
              ? "border-emerald-400/50 bg-emerald-500/[0.06]"
              : "border-slate-800/80 bg-slate-950/40"
          }`}
        >
          <button
            type="button"
            onClick={() => setXiOpen((v) => !v)}
            aria-expanded={xiOpen}
            className="flex w-full items-center justify-between px-3 py-2.5 text-left text-xs font-bold text-slate-100 hover:bg-slate-800/30 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <span className="flex items-center gap-2">
              Playing XI Declared
              <span className="hidden text-[10px] font-normal text-slate-400 sm:inline">
                (tap any player for stats &amp; form)
              </span>
              {scorecard.status === "team_declaration" && (
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300 animate-pulse">
                  JUST ANNOUNCED
                </span>
              )}
            </span>
            <span className="flex items-center gap-1.5 text-[11px] font-normal text-slate-400">
              {match.teamAShort} vs {match.teamBShort}
              {xiOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </span>
          </button>

          {xiOpen && (
            <div className="grid grid-cols-1 gap-3 border-t border-slate-800/80 p-3 sm:grid-cols-2">
              {[
                { name: match.teamA, short: match.teamAShort, xi: scorecard.teamAXI },
                { name: match.teamB, short: match.teamBShort, xi: scorecard.teamBXI }
              ].map((team) => (
                <div key={team.short}>
                  <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-white">
                    <TeamFlag shortName={team.short} size="sm" />
                    <span>{team.name}</span>
                  </div>
                  <ol className="space-y-1">
                    {team.xi.map((p, idx) => (
                      <li key={p.name}>
                        <button
                          type="button"
                          onClick={() =>
                            onSelectPlayer({
                              name: p.name,
                              teamName: team.name,
                              teamShort: team.short
                            })
                          }
                          className="group flex w-full items-center justify-between gap-2 rounded-lg bg-slate-900/70 px-2 py-1.5 text-left text-[11px] transition hover:bg-slate-800/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span className="w-3 font-mono text-[10px] text-slate-500">
                              {idx + 1}
                            </span>
                            <PlayerAvatar name={p.name} teamShort={team.short} size="xs" />
                            <span className="truncate font-medium text-slate-200 group-hover:text-emerald-300 group-hover:underline">
                              {p.name}
                              {p.isCaptain && (
                                <span className="ml-1 rounded bg-amber-400/20 px-1 text-[9px] font-bold text-amber-300">
                                  C
                                </span>
                              )}
                              {p.isWicketKeeper && (
                                <span className="ml-1 rounded bg-sky-400/20 px-1 text-[9px] font-bold text-sky-300">
                                  WK
                                </span>
                              )}
                            </span>
                          </span>
                          <span className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-semibold ${roleBadgeClass(p.role)}`}>
                            {p.role}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
