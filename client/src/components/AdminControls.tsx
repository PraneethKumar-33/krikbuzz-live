import { useState } from "react";
import { Shield, Zap } from "lucide-react";
import { ApiError, api } from "../lib/api";

interface Props {
  matchId: string;
}

const PRESETS: Array<{ label: string; className: string; payload: { runs?: number; wicket?: boolean; extra?: "wide" | "no_ball" } }> = [
  { label: "Dot", className: "bg-slate-800 text-slate-200", payload: { runs: 0 } },
  { label: "1", className: "bg-slate-700 text-white", payload: { runs: 1 } },
  { label: "4", className: "bg-sky-500 text-slate-950", payload: { runs: 4 } },
  { label: "6", className: "bg-purple-500 text-white", payload: { runs: 6 } },
  { label: "Wicket", className: "bg-red-500 text-white", payload: { wicket: true } },
  { label: "Wide", className: "bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/40", payload: { extra: "wide" } },
  { label: "No Ball", className: "bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/40", payload: { extra: "no_ball", runs: 0 } },
  { label: "Random", className: "bg-emerald-500 text-slate-950", payload: {} }
];

export function AdminControls({ matchId }: Props) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const trigger = async (label: string, payload: { runs?: number; wicket?: boolean; extra?: "wide" | "no_ball" }) => {
    setBusy(true);
    setMsg(null);
    try {
      const res = await api.simulateBall(matchId, payload);
      setMsg(`Injected ${label} (seq #${res.ball.seq})`);
      window.setTimeout(() => setMsg(null), 2500);
    } catch (err) {
      setMsg(err instanceof ApiError ? err.message : "Failed to simulate.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      aria-label="Admin simulator controls"
      className="rounded-2xl border border-amber-500/30 bg-amber-500/[0.05] p-3"
    >
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="inline-flex items-center gap-1.5 font-bold text-amber-300">
          <Shield className="h-3.5 w-3.5" /> Admin Ball Simulator
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] text-amber-200/80">
          <Zap className="h-3 w-3" /> {msg || "Instant broadcast"}
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            disabled={busy}
            onClick={() => void trigger(p.label, p.payload)}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition hover:opacity-90 disabled:opacity-50 ${p.className}`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </section>
  );
}
