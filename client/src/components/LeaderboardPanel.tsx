import { Award } from "lucide-react";
import type { LeaderboardEntry, User } from "../types";

interface Props {
  leaderboard: LeaderboardEntry[];
  user: User | null;
}

export function LeaderboardPanel({ leaderboard, user }: Props) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span className="inline-flex items-center gap-1.5 font-semibold text-white">
          <Award className="h-4 w-4 text-amber-400" />
          Live Fan Leaderboard
        </span>
        <span className="text-[11px]">{leaderboard.length} ranked</span>
      </div>

      {leaderboard.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 py-10 text-center text-xs text-slate-500">
          No predictions scored yet. Lock in the next over to claim #1!
        </div>
      ) : (
        <div className="max-h-[340px] space-y-1.5 overflow-y-auto pr-1">
          {leaderboard.map((entry) => {
            const isMe = user?.id === entry.userId;
            return (
              <div
                key={entry.userId}
                className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs ${
                  isMe
                    ? "border-emerald-500/40 bg-emerald-500/10"
                    : "border-slate-800 bg-stadium-850/60"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      entry.rank === 1
                        ? "bg-amber-400 text-slate-950"
                        : entry.rank === 2
                          ? "bg-slate-300 text-slate-950"
                          : entry.rank === 3
                            ? "bg-amber-700 text-white"
                            : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {entry.rank}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-slate-100">
                      {entry.name} {isMe && <span className="text-emerald-400">(You)</span>}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {entry.exactHits} exact · {entry.closeHits} close · {entry.totalPredictions} picks
                    </div>
                  </div>
                </div>
                <span className="tabular ml-2 text-sm font-extrabold text-emerald-300">
                  {entry.points}
                  <span className="ml-0.5 text-[10px] font-normal text-slate-400">pts</span>
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
