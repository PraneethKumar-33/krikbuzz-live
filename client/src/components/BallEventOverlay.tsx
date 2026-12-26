import type { Ball } from "../types";

export interface BallEventBanner {
  seq: number;
  kind: "six" | "four" | "wicket";
  title: string;
  subtitle: string;
}

export function classifyBallEvent(ball: Ball): BallEventBanner | null {
  if (ball.isWicket) {
    return {
      seq: ball.seq,
      kind: "wicket",
      title: "WICKET!",
      subtitle: `${ball.dismissedBatter || ball.batter} out · ${(ball.wicketType || "out").replace(/_/g, " ")}`
    };
  }
  if (ball.runsOffBat === 6) {
    return {
      seq: ball.seq,
      kind: "six",
      title: "SIX!",
      subtitle: `${ball.batter} clears the ropes!`
    };
  }
  if (ball.runsOffBat === 4) {
    return {
      seq: ball.seq,
      kind: "four",
      title: "FOUR!",
      subtitle: `${ball.batter} cracks a boundary!`
    };
  }
  return null;
}

const SPARKS = [
  { dx: "-72px", dy: "-58px", color: "bg-purple-300" },
  { dx: "68px", dy: "-62px", color: "bg-amber-300" },
  { dx: "-44px", dy: "-78px", color: "bg-fuchsia-300" },
  { dx: "48px", dy: "-74px", color: "bg-sky-300" },
  { dx: "-86px", dy: "-14px", color: "bg-amber-200" },
  { dx: "86px", dy: "-18px", color: "bg-purple-200" },
  { dx: "0px", dy: "-86px", color: "bg-white" },
  { dx: "-34px", dy: "48px", color: "bg-amber-300" },
  { dx: "36px", dy: "44px", color: "bg-fuchsia-300" }
];

export function BallEventOverlay({ event }: { event: BallEventBanner | null }) {
  if (!event) return null;

  const isSix = event.kind === "six";
  const isFour = event.kind === "four";
  const isWicket = event.kind === "wicket";

  const backdrop = isSix
    ? "bg-gradient-to-br from-purple-900/85 via-fuchsia-900/75 to-indigo-950/90"
    : isFour
      ? "bg-gradient-to-r from-sky-950/90 via-cyan-900/80 to-blue-950/90"
      : "bg-gradient-to-br from-red-950/92 via-rose-900/80 to-slate-950/92";

  const titleClass = isSix
    ? "anim-six-burst text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-white to-purple-200 drop-shadow-[0_0_24px_rgba(192,132,252,0.85)]"
    : isFour
      ? "anim-four-sweep text-transparent bg-clip-text bg-gradient-to-b from-white via-sky-200 to-cyan-300 drop-shadow-[0_0_22px_rgba(56,189,248,0.8)]"
      : "anim-wicket-impact text-transparent bg-clip-text bg-gradient-to-b from-white via-red-200 to-red-400 drop-shadow-[0_0_24px_rgba(239,68,68,0.9)]";

  const ringClass = isSix
    ? "border-purple-400/70"
    : isFour
      ? "border-sky-400/70"
      : "border-red-500/80";

  return (
    <div
      key={event.seq}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center overflow-hidden rounded-2xl backdrop-blur-[2px] anim-overlay-fade ${backdrop}`}
    >
      {/* Expanding shockwave ring */}
      <span
        className={`absolute h-28 w-28 rounded-full border-4 anim-shock-ring ${ringClass}`}
      />

      {/* Confetti sparks for 6 and Wicket */}
      {(isSix || isWicket || isFour) &&
        SPARKS.map((s, i) => (
          <span
            key={i}
            style={{ "--dx": s.dx, "--dy": s.dy } as React.CSSProperties}
            className={`absolute h-2 w-2 rounded-full anim-spark ${
              isWicket ? "bg-red-300" : isFour ? "bg-sky-300" : s.color
            }`}
          />
        ))}

      <div className="relative flex flex-col items-center text-center px-4">
        <span className={`text-5xl font-black tracking-wider sm:text-6xl ${titleClass}`}>
          {event.title}
        </span>
        <span className="mt-1 rounded-full bg-black/45 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/15 backdrop-blur">
          {event.subtitle}
        </span>
      </div>
    </div>
  );
}

/**
 * CREX-style live Ball Outcome Spotlight Orb shown beside the scoreline.
 */
export function BallSpotlightOrb({ ball }: { ball: Ball | null }) {
  if (!ball) {
    return (
      <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl border border-slate-700/80 bg-slate-900/70 text-center">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Live</span>
        <span className="mt-0.5 text-sm font-bold text-slate-300">WAIT</span>
      </div>
    );
  }

  let main = String(ball.totalRuns);
  let sub = ball.totalRuns === 1 ? "RUN" : "RUNS";
  let style = "border-slate-700 bg-slate-800/90 text-slate-100";

  if (ball.isWicket) {
    main = "W";
    sub = "OUT";
    style = "border-red-400 bg-gradient-to-br from-red-600 to-rose-700 text-white shadow-lg shadow-red-600/40";
  } else if (ball.extraType === "wide") {
    main = ball.extraRuns > 1 ? `${ball.extraRuns}Wd` : "WD";
    sub = "WIDE";
    style = "border-amber-400/70 bg-gradient-to-br from-amber-500/30 to-amber-600/20 text-amber-200";
  } else if (ball.extraType === "no_ball") {
    main = ball.runsOffBat > 0 ? `${ball.runsOffBat}+NB` : "NB";
    sub = "NO BALL";
    style = "border-amber-400/70 bg-gradient-to-br from-amber-500/30 to-amber-600/20 text-amber-200";
  } else if (ball.runsOffBat === 6) {
    main = "6";
    sub = "SIX!";
    style = "border-purple-300 bg-gradient-to-br from-purple-500 to-fuchsia-600 text-white shadow-lg shadow-purple-500/45";
  } else if (ball.runsOffBat === 4) {
    main = "4";
    sub = "FOUR!";
    style = "border-sky-300 bg-gradient-to-br from-sky-400 to-blue-600 text-slate-950 shadow-lg shadow-sky-500/40";
  } else if (ball.runsOffBat === 0) {
    main = "0";
    sub = "DOT";
    style = "border-slate-600/80 bg-gradient-to-br from-slate-800 to-slate-900 text-slate-300";
  }

  return (
    <div
      key={ball.seq}
      className={`anim-orb-pop flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl border-2 text-center transition-all sm:h-24 sm:w-24 ${style}`}
    >
      <span className="tabular text-3xl font-black leading-none sm:text-4xl">{main}</span>
      <span className="mt-1 text-[10px] font-extrabold tracking-widest opacity-90 sm:text-[11px]">{sub}</span>
    </div>
  );
}
