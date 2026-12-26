import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Lock, Target } from "lucide-react";
import { ApiError, api } from "../lib/api";
import type { Prediction, PredictionBucket, Scorecard, User } from "../types";

interface Props {
  matchId: string;
  scorecard: Scorecard;
  user: User | null;
  lastScoredBanner: string | null;
  onRequestAuth: () => void;
}

const BUCKETS: Array<{ value: PredictionBucket; label: string; hint: string }> = [
  { value: "0-5", label: "0–5", hint: "Tight over" },
  { value: "6-10", label: "6–10", hint: "Par over" },
  { value: "11+", label: "11+", hint: "Big over" }
];

export function PredictionsPanel({
  matchId,
  scorecard,
  user,
  lastScoredBanner,
  onRequestAuth
}: Props) {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [submitting, setSubmitting] = useState<PredictionBucket | null>(null);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const loadMine = useCallback(async () => {
    if (!user) {
      setPredictions([]);
      return;
    }
    try {
      const res = await api.getMyPredictions(matchId);
      setPredictions(res.predictions);
    } catch {
      // ignore transient error
    }
  }, [matchId, user]);

  useEffect(() => {
    void loadMine();
  }, [loadMine, scorecard.loopNumber, scorecard.currentOver, lastScoredBanner]);

  const target = scorecard.nextPredictableOver;
  const existingForTarget = target
    ? predictions.find((p) => p.innings === target.innings && p.over === target.over)
    : undefined;

  const handlePredict = async (bucket: PredictionBucket) => {
    if (!user) {
      onRequestAuth();
      return;
    }
    if (!target) return;
    setSubmitting(bucket);
    setFeedback(null);
    try {
      await api.submitPrediction(matchId, target.innings, target.over, bucket);
      setFeedback({
        kind: "ok",
        text: `Locked in ${bucket} runs for Innings ${target.innings}, Over ${target.over}!`
      });
      await loadMine();
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof ApiError ? err.message : "Failed to save prediction."
      });
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-800 bg-stadium-850/70 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Target className="h-4 w-4 text-emerald-400" />
            Next Over Prediction
          </div>
          <span className="text-[11px] font-medium text-amber-300">10 exact · 3 close</span>
        </div>

        {target ? (
          <>
            <p className="mt-1 text-xs text-slate-400">
              Predict total runs in{" "}
              <strong className="text-slate-200">
                Innings {target.innings}, Over {target.over}
              </strong>
              . Locks the instant ball {target.over - 1}.1 is bowled.
            </p>

            {existingForTarget ? (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-500/15 px-3 py-2.5 text-xs font-medium text-emerald-200 ring-1 ring-emerald-500/30">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  You predicted <strong>{existingForTarget.bucket} runs</strong> for Over{" "}
                  {existingForTarget.over}. Scoring triggers right after the over finishes!
                </span>
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {BUCKETS.map((b) => (
                  <button
                    key={b.value}
                    type="button"
                    disabled={submitting !== null}
                    onClick={() => void handlePredict(b.value)}
                    className="group rounded-xl border border-slate-700 bg-slate-900/90 px-2 py-3 text-center transition hover:border-emerald-400 hover:bg-emerald-500/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:opacity-60"
                  >
                    <div className="tabular text-base font-extrabold text-white group-hover:text-emerald-300">
                      {b.label}
                    </div>
                    <div className="mt-0.5 text-[10px] text-slate-400">{b.hint}</div>
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-slate-900/70 px-3 py-2.5 text-xs text-slate-400">
            <Lock className="h-4 w-4 shrink-0" />
            <span>
              All overs in this innings are underway or finished. Next window opens shortly!
            </span>
          </div>
        )}

        {!user && (
          <button
            type="button"
            onClick={onRequestAuth}
            className="mt-3 w-full rounded-xl bg-emerald-500 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            Sign in to save predictions
          </button>
        )}

        {feedback && (
          <p
            role="status"
            className={`mt-2.5 rounded-lg px-2.5 py-1.5 text-xs ${
              feedback.kind === "ok"
                ? "bg-emerald-500/15 text-emerald-300"
                : "bg-red-500/15 text-red-300"
            }`}
          >
            {feedback.text}
          </p>
        )}
      </div>

      {/* My predictions history */}
      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Your Picks (Loop #{scorecard.loopNumber})
        </h3>
        {predictions.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-800 py-5 text-center text-xs text-slate-500">
            {user ? "No predictions placed in this match yet." : "Sign in to track your predictions."}
          </p>
        ) : (
          <ul className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
            {[...predictions].reverse().map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-stadium-850/50 px-3 py-2 text-xs"
              >
                <div>
                  <span className="font-semibold text-slate-200">
                    Inn {p.innings} · Over {p.over}
                  </span>
                  <span className="ml-2 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-slate-300">
                    Pick: {p.bucket}
                  </span>
                </div>
                {p.status === "scored" ? (
                  <span
                    className={`tabular rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      p.pointsAwarded === 10
                        ? "bg-emerald-500/20 text-emerald-300"
                        : p.pointsAwarded === 3
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {p.actualRuns} runs · +{p.pointsAwarded} pts
                  </span>
                ) : (
                  <span className="text-[11px] text-sky-300">Pending</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
