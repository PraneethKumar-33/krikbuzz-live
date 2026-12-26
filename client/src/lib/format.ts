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
      className: "bg-[#FF3B30] text-white shadow-sm shadow-[#FF3B30]/40 ring-1 ring-[#FF6259]/60"
    };
  }
  if (ball.extraType === "wide") {
    return {
      label: ball.extraRuns > 1 ? `${ball.extraRuns}Wd` : "Wd",
      className: "bg-[#EDD500]/15 text-[#EDD500] ring-1 ring-[#EDD500]/40"
    };
  }
  if (ball.extraType === "no_ball") {
    return {
      label: ball.runsOffBat > 0 ? `${ball.runsOffBat}Nb` : "Nb",
      className: "bg-[#EDD500]/15 text-[#EDD500] ring-1 ring-[#EDD500]/40"
    };
  }
  if (ball.extraType === "bye" || ball.extraType === "leg_bye") {
    const suffix = ball.extraType === "bye" ? "B" : "Lb";
    return {
      label: `${ball.totalRuns}${suffix}`,
      className: "bg-[#243040] text-slate-200 ring-1 ring-white/10"
    };
  }
  if (ball.runsOffBat === 6) {
    return {
      label: "6",
      className: "bg-[#B6FF2E] text-[#0F141A] font-black shadow-sm shadow-[#B6FF2E]/35 ring-1 ring-[#B6FF2E]"
    };
  }
  if (ball.runsOffBat === 4) {
    return {
      label: "4",
      className: "bg-[#EDD500] text-[#0F141A] font-black shadow-sm shadow-[#EDD500]/35 ring-1 ring-[#EDD500]"
    };
  }
  if (ball.runsOffBat === 0) {
    return {
      label: "•",
      className: "bg-[#0F141A] text-slate-400 ring-1 ring-white/10"
    };
  }
  return {
    label: String(ball.totalRuns),
    className: "bg-[#243040] text-slate-100 ring-1 ring-white/10"
  };
}

export function chipColorClass(label: string, isWicket: boolean): string {
  if (isWicket || label === "W") return "bg-[#FF3B30] text-white border-[#FF6259]/70 font-bold";
  if (label === "6") return "bg-[#B6FF2E] text-[#0F141A] border-[#B6FF2E] font-black";
  if (label === "4") return "bg-[#EDD500] text-[#0F141A] border-[#EDD500] font-black";
  if (label.includes("Wd") || label.includes("Nb")) {
    return "bg-[#EDD500]/15 text-[#EDD500] border-[#EDD500]/45";
  }
  if (label === "0") return "bg-[#0F141A] text-slate-400 border-white/10";
  return "bg-[#243040] text-slate-100 border-white/10";
}

export function formatTimeAgo(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 5) return "just now";
  if (diffSec < 60) return `${diffSec}s ago`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
}
