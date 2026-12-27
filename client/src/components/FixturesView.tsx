import { useMemo, useState } from "react";
import { Calendar, MapPin, PlayCircle, Radio } from "lucide-react";
import { SERIES_LIST } from "../data/crexSections";
import type { MatchListItem } from "../types";
import { MatchHistoryView } from "./MatchHistoryView";
import type { SelectedPlayerRef } from "./PlayerModal";
import { TeamFlag } from "./TeamFlag";

interface Props {
  matches: MatchListItem[];
  onOpenLiveMatch: (matchId: string) => void;
  onSelectPlayer: (player: SelectedPlayerRef) => void;
}

export function FixturesView({ matches, onOpenLiveMatch, onSelectPlayer }: Props) {
  const [tab, setTab] = useState<"live" | "upcoming" | "results">("live");
  const [format, setFormat] = useState<string>("All");

  const upcomingMatches = useMemo(() => {
    const rows: Array<{
      id: string;
      seriesTitle: string;
      label: string;
      teamA: string;
      teamAShort: string;
      teamB: string;
      teamBShort: string;
      date: string;
      time: string;
      venue: string;
      format: string;
    }> = [];
    for (const s of SERIES_LIST) {
      for (const m of s.matches) {
        if (m.status === "Upcoming") {
          rows.push({
            id: m.id,
            seriesTitle: s.title,
            label: m.label,
            teamA: m.teamA,
            teamAShort: m.teamAShort,
            teamB: m.teamB,
            teamBShort: m.teamBShort,
            date: m.date,
            time: m.time,
            venue: m.venue,
            format: m.format
          });
        }
      }
    }
    return rows.filter((r) => format === "All" || r.format === format);
  }, [format]);

  const filteredLive = useMemo(() => {
    return matches.filter((m) => {
      if (format === "All") return true;
      const label = (m.context?.formatLabel || m.format || "").toUpperCase();
      return label.includes(format.toUpperCase());
    });
  }, [matches, format]);

  return (
    <section aria-label="Match fixtures and schedule" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-lg font-extrabold text-white">
            <Calendar className="h-5 w-5 text-[#0057FF]" />
            Fixtures &amp; Schedule
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Live match centres, upcoming international &amp; league fixtures, and completed match archive.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-[#18202A] p-1 ring-1 ring-white/10">
          {(
            [
              { key: "live", label: `Live (${matches.length})` },
              { key: "upcoming", label: "Upcoming" },
              { key: "results", label: "Results" }
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                tab === t.key ? "bg-[#0057FF] text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab !== "results" && (
        <div className="flex flex-wrap gap-1.5">
          {["All", "T20I", "ODI", "Test", "T20"].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFormat(f)}
              className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                format === f
                  ? "bg-[#00A260] text-white"
                  : "bg-[#18202A] text-slate-300 ring-1 ring-white/10 hover:text-white"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      )}

      {tab === "live" && (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filteredLive.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onOpenLiveMatch(m.id)}
              className="crex-card group rounded-2xl p-4 text-left transition hover:border-[#00A260]/60"
            >
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="truncate font-semibold text-slate-400">
                  {m.context?.formatLabel || m.context?.seriesLabel || "Live Match"}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FF3B30]/15 px-2 py-0.5 text-[10px] font-bold text-[#FF3B30]">
                  <Radio className="h-3 w-3 animate-pulse" />
                  LIVE
                </span>
              </div>

              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between text-sm font-bold text-white">
                  <span className="flex items-center gap-2">
                    <TeamFlag shortName={m.teamAShort} size="md" />
                    <span>{m.teamA}</span>
                  </span>
                  <span className="tabular text-xs font-extrabold text-[#00A260]">
                    {m.scorecard.battingTeam === m.teamA
                      ? `${m.scorecard.runs}/${m.scorecard.wickets} (${m.scorecard.overs})`
                      : ""}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm font-bold text-white">
                  <span className="flex items-center gap-2">
                    <TeamFlag shortName={m.teamBShort} size="md" />
                    <span>{m.teamB}</span>
                  </span>
                  <span className="tabular text-xs font-extrabold text-[#00A260]">
                    {m.scorecard.battingTeam === m.teamB
                      ? `${m.scorecard.runs}/${m.scorecard.wickets} (${m.scorecard.overs})`
                      : ""}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-white/[0.07] pt-2.5 text-[11px]">
                <span className="truncate text-[#EDD500]">
                  {m.venue || "Live Broadcast"}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 font-bold text-[#00A260] group-hover:translate-x-0.5 transition">
                  <PlayCircle className="h-3.5 w-3.5" />
                  Open
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {tab === "upcoming" && (
        <div className="grid gap-3 md:grid-cols-2">
          {upcomingMatches.map((m) => (
            <div key={m.id} className="crex-card rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="truncate font-semibold text-[#3378FF]">{m.seriesTitle}</span>
                <span className="shrink-0 rounded bg-[#0F141A] px-2 py-0.5 font-bold text-slate-300">
                  {m.label} · {m.format}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-1.5 text-sm font-bold text-white">
                  <div className="flex items-center gap-2">
                    <TeamFlag shortName={m.teamAShort} size="md" />
                    <span>{m.teamA}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <TeamFlag shortName={m.teamBShort} size="md" />
                    <span>{m.teamB}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-extrabold text-[#EDD500]">{m.date}</div>
                  <div className="text-[11px] font-semibold text-slate-300">{m.time}</div>
                </div>
              </div>
              <div className="flex items-center gap-1 border-t border-white/[0.07] pt-2 text-[11px] text-slate-400">
                <MapPin className="h-3 w-3 shrink-0" />
                {m.venue}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "results" && <MatchHistoryView onSelectPlayer={onSelectPlayer} />}
    </section>
  );
}
