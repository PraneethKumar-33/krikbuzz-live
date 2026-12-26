export function formatBallBadge(ball: {
  isWicket: boolean;
  extraType: string | null;
  extraRuns: number;
  runsOffBat: number;
  totalRuns: number;
}): { label: string; className: string } {
  if (ball.isWicket) {
    return {
      label: "W",
      className: "bg-red-500 text-white shadow-sm shadow-red-500/40 ring-1 ring-red-400/50"
    };
  }
  if (ball.extraType === "wide") {
    return {
      label: ball.extraRuns > 1 ? `${ball.extraRuns}Wd` : "Wd",
      className: "bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/40"
    };
  }
  if (ball.extraType === "no_ball") {
    return {
      label: ball.runsOffBat > 0 ? `${ball.runsOffBat}Nb` : "Nb",
      className: "bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/40"
    };
  }
  if (ball.extraType === "bye" || ball.extraType === "leg_bye") {
    const suffix = ball.extraType === "bye" ? "B" : "Lb";
    return {
      label: `${ball.totalRuns}${suffix}`,
      className: "bg-slate-700/80 text-slate-200 ring-1 ring-slate-600/60"
    };
  }
  if (ball.runsOffBat === 6) {
    return {
      label: "6",
      className: "bg-purple-500 text-white shadow-sm shadow-purple-500/40 ring-1 ring-purple-300/50"
    };
  }
  if (ball.runsOffBat === 4) {
    return {
      label: "4",
      className: "bg-sky-500 text-slate-950 font-extrabold shadow-sm shadow-sky-500/35 ring-1 ring-sky-300/60"
    };
  }
  if (ball.runsOffBat === 0) {
    return {
      label: "•",
      className: "bg-slate-800/90 text-slate-400 ring-1 ring-slate-700/70"
    };
  }
  return {
    label: String(ball.totalRuns),
    className: "bg-slate-700/80 text-slate-100 ring-1 ring-slate-600/70"
  };
}

export function chipColorClass(label: string, isWicket: boolean): string {
  if (isWicket || label === "W") return "bg-red-500 text-white border-red-400/60";
  if (label === "6") return "bg-purple-500 text-white border-purple-300/60";
  if (label === "4") return "bg-sky-500 text-slate-950 border-sky-300/60 font-bold";
  if (label.includes("Wd") || label.includes("Nb")) {
    return "bg-amber-500/20 text-amber-300 border-amber-400/40";
  }
  if (label === "0") return "bg-slate-800 text-slate-400 border-slate-700";
  return "bg-slate-700/80 text-slate-100 border-slate-600/70";
}

export function formatTimeAgo(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 5) return "just now";
  if (diffSec < 60) return `${diffSec}s ago`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
}
