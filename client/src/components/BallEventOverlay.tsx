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
  { dx: "-72px", dy: "-58px", color: "bg-[#B6FF2E]" },
  { dx: "68px", dy: "-62px", color: "bg-[#EDD500]" },
  { dx: "-44px", dy: "-78px", color: "bg-[#00A260]" },
  { dx: "48px", dy: "-74px", color: "bg-[#B6FF2E]" },
  { dx: "-86px", dy: "-14px", color: "bg-[#EDD500]" },
  { dx: "86px", dy: "-18px", color: "bg-[#B6FF2E]" },
  { dx: "0px", dy: "-86px", color: "bg-white" },
  { dx: "-34px", dy: "48px", color: "bg-[#EDD500]" },
  { dx: "36px", dy: "44px", color: "bg-[#B6FF2E]" }
];

export function BallEventOverlay({ event }: { event: BallEventBanner | null }) {
  if (!event) return null;

  const isSix = event.kind === "six";
  const isFour = event.kind === "four";
  const isWicket = event.kind === "wicket";

  const backdrop = isSix
    ? "bg-gradient-to-br from-[#0F141A]/90 via-[#00A260]/60 to-[#0F141A]/92"
    : isFour
      ? "bg-gradient-to-r from-[#0F141A]/92 via-[#EDD500]/35 to-[#0F141A]/92"
      : "bg-gradient-to-br from-[#0F141A]/92 via-[#FF3B30]/55 to-[#0F141A]/92";

  const titleClass = isSix
    ? "anim-six-burst text-[#B6FF2E] drop-shadow-[0_0_26px_rgba(182,255,46,0.75)]"
    : isFour
      ? "anim-four-sweep text-[#EDD500] drop-shadow-[0_0_24px_rgba(237,213,0,0.7)]"
      : "anim-wicket-impact text-[#FF3B30] drop-shadow-[0_0_26px_rgba(255,59,48,0.85)]";

  const ringClass = isSix
    ? "border-[#B6FF2E]/80"
    : isFour
      ? "border-[#EDD500]/80"
      : "border-[#FF3B30]/85";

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

      {(isSix || isWicket || isFour) &&
        SPARKS.map((s, i) => (
          <span
            key={i}
            style={{ "--dx": s.dx, "--dy": s.dy } as React.CSSProperties}
            className={`absolute h-2 w-2 rounded-full anim-spark ${
              isWicket ? "bg-[#FF3B30]" : isFour ? "bg-[#EDD500]" : s.color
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
  let style = "border-white/15 bg-[#18202A] text-slate-100";

  if (ball.isWicket) {
    main = "W";
    sub = "OUT";
    style = "border-[#FF3B30] bg-[#FF3B30] text-white shadow-lg shadow-[#FF3B30]/40";
  } else if (ball.extraType === "wide") {
    main = ball.extraRuns > 1 ? `${ball.extraRuns}Wd` : "WD";
    sub = "WIDE";
    style = "border-[#EDD500]/70 bg-[#EDD500]/15 text-[#EDD500]";
  } else if (ball.extraType === "no_ball") {
    main = ball.runsOffBat > 0 ? `${ball.runsOffBat}+NB` : "NB";
    sub = "NO BALL";
    style = "border-[#EDD500]/70 bg-[#EDD500]/15 text-[#EDD500]";
  } else if (ball.runsOffBat === 6) {
    main = "6";
    sub = "SIX!";
    style = "border-[#B6FF2E] bg-[#B6FF2E] text-[#0F141A] shadow-lg shadow-[#B6FF2E]/35";
  } else if (ball.runsOffBat === 4) {
    main = "4";
    sub = "FOUR!";
    style = "border-[#EDD500] bg-[#EDD500] text-[#0F141A] shadow-lg shadow-[#EDD500]/35";
  } else if (ball.runsOffBat === 0) {
    main = "0";
    sub = "DOT";
    style = "border-white/10 bg-[#0F141A] text-slate-300";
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
