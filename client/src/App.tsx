import { useCallback, useEffect, useRef, useState } from "react";
import {
  Activity,
  Award,
  Bell,
  BellOff,
  LogIn,
  LogOut,
  MessageSquare,
  PanelRightClose,
  RefreshCw,
  Sparkles,
  Target,
  Wifi,
  WifiOff
} from "lucide-react";
import { AdminControls } from "./components/AdminControls";
import { AskPanel } from "./components/AskPanel";
import { AuthModal } from "./components/AuthModal";
import { classifyBallEvent, type BallEventBanner } from "./components/BallEventOverlay";
import { BallFeed } from "./components/BallFeed";
import { ChatPanel } from "./components/ChatPanel";
import { LeaderboardPanel } from "./components/LeaderboardPanel";
import { MatchConditionsCard } from "./components/MatchConditionsCard";
import { MatchSelector } from "./components/MatchSelector";
import { PlayerModal, type SelectedPlayerRef } from "./components/PlayerModal";
import { PredictionsPanel } from "./components/PredictionsPanel";
import { ScoreboardCard } from "./components/ScoreboardCard";
import { ScorecardTables } from "./components/ScorecardTables";
import { useMatchStream } from "./hooks/useMatchStream";
import { api, clearAuth, getStoredUser } from "./lib/api";
import type { Ball, GenderCategory, MatchListItem, User } from "./types";

type TabKey = "live" | "predict" | "chat" | "ask" | "ranks";
type SideTabKey = "predict" | "chat" | "ask" | "ranks";

const DEFAULT_MATCH_ID = "demo";

export default function App() {
  const [user, setUser] = useState<User | null>(() => getStoredUser());
  const [authOpen, setAuthOpen] = useState(false);
  const [activeMatchId, setActiveMatchId] = useState(DEFAULT_MATCH_ID);
  const [categoryFilter, setCategoryFilter] = useState<"all" | GenderCategory>("all");
  const [matchesList, setMatchesList] = useState<MatchListItem[]>([]);
  const [mobileTab, setMobileTab] = useState<TabKey>("live");
  const [desktopTab, setDesktopTab] = useState<SideTabKey>("predict");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [wicketAlertsEnabled, setWicketAlertsEnabled] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<SelectedPlayerRef | null>(null);
  const [eventBanner, setEventBanner] = useState<BallEventBanner | null>(null);
  const lastAnimatedSeqRef = useRef<number>(0);
  const eventTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let mounted = true;
    const loadMatches = () => {
      api
        .listMatches()
        .then((res) => {
          if (mounted) setMatchesList(res.matches);
        })
        .catch(() => undefined);
    };
    loadMatches();
    const timer = window.setInterval(loadMatches, 4000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 4500);
  }, []);

  const handleWicket = useCallback(
    (ball: Ball) => {
      const body = `${ball.dismissedBatter || ball.batter} out (${(ball.wicketType || "out").replace(/_/g, " ")}) · ${ball.battingTeam} ${ball.scoreAfter}/${ball.wicketsAfter} (${ball.oversDisplay})`;
      showToast(`WICKET! ${body}`);

      if (!wicketAlertsEnabled || !("Notification" in window)) return;
      if (Notification.permission === "granted") {
        if ("serviceWorker" in navigator) {
          navigator.serviceWorker.ready
            .then((reg) =>
              reg.showNotification("WICKET! — Krikbuzz Live", {
                body,
                icon: "/icon.svg",
                tag: `wicket-${ball.seq}`
              })
            )
            .catch(() => {
              new Notification("WICKET! — Krikbuzz Live", { body, icon: "/icon.svg" });
            });
        } else {
          new Notification("WICKET! — Krikbuzz Live", { body, icon: "/icon.svg" });
        }
      }
    },
    [wicketAlertsEnabled, showToast]
  );

  const stream = useMatchStream(activeMatchId, handleWicket);

  // Reset event animation guard when switching matches
  useEffect(() => {
    lastAnimatedSeqRef.current = 0;
    setEventBanner(null);
    setSelectedPlayer(null);
  }, [activeMatchId]);

  // Trigger dramatic CREX-style SIX / FOUR / WICKET overlay when a new ball lands
  const latestBall = stream.balls[0] || null;
  useEffect(() => {
    if (!latestBall) return;
    if (lastAnimatedSeqRef.current === 0) {
      // First load — record current seq without replaying an old banner
      lastAnimatedSeqRef.current = latestBall.seq;
      return;
    }
    if (latestBall.seq <= lastAnimatedSeqRef.current) return;
    lastAnimatedSeqRef.current = latestBall.seq;

    const banner = classifyBallEvent(latestBall);
    if (!banner) return;
    setEventBanner(banner);
    if (eventTimerRef.current !== null) clearTimeout(eventTimerRef.current);
    eventTimerRef.current = window.setTimeout(() => {
      setEventBanner((prev) => (prev?.seq === banner.seq ? null : prev));
    }, 2400);
  }, [latestBall]);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "granted") {
      setWicketAlertsEnabled(localStorage.getItem("krikbuzz_wicket_alerts") === "1");
    }
  }, []);

  const toggleWicketAlerts = async () => {
    if (!("Notification" in window)) {
      showToast("Browser notifications are not supported here (in-app wicket alerts stay active).");
      return;
    }
    if (wicketAlertsEnabled) {
      setWicketAlertsEnabled(false);
      localStorage.setItem("krikbuzz_wicket_alerts", "0");
      showToast("Wicket push notifications muted.");
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      setWicketAlertsEnabled(true);
      localStorage.setItem("krikbuzz_wicket_alerts", "1");
      showToast("Wicket push notifications enabled!");
    } else {
      showToast("Notification permission denied. You'll still get in-app alerts.");
    }
  };

  // Allow Escape to close desktop right-side drawer when no modal is open
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && drawerOpen && !selectedPlayer && !authOpen) {
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, selectedPlayer, authOpen]);

  const toggleDesktopDrawer = (tab: SideTabKey) => {
    if (drawerOpen && desktopTab === tab) {
      setDrawerOpen(false);
    } else {
      setDesktopTab(tab);
      setDrawerOpen(true);
    }
  };

  const handleLogout = () => {
    clearAuth();
    setUser(null);
    showToast("Signed out.");
  };

  const connMeta = {
    live: { label: "Live", cls: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30", Icon: Wifi },
    connecting: { label: "Connecting", cls: "bg-sky-500/15 text-sky-300 ring-sky-500/30", Icon: RefreshCw },
    reconnecting: { label: "Syncing", cls: "bg-amber-500/15 text-amber-300 ring-amber-500/30", Icon: RefreshCw },
    offline: { label: "Offline", cls: "bg-red-500/15 text-red-300 ring-red-500/30", Icon: WifiOff }
  }[stream.connectionState];
  const ConnIcon = connMeta.Icon;

  const sideTabs: Array<{ key: SideTabKey; label: string; Icon: typeof Target }> = [
    { key: "predict", label: "Predict", Icon: Target },
    { key: "chat", label: "Chat", Icon: MessageSquare },
    { key: "ask", label: "Ask AI", Icon: Sparkles },
    { key: "ranks", label: "Ranks", Icon: Award }
  ];

  const renderInteractivePanel = (key: SideTabKey) => {
    if (!stream.scorecard) return null;
    if (key === "predict") {
      return (
        <PredictionsPanel
          matchId={activeMatchId}
          scorecard={stream.scorecard}
          user={user}
          lastScoredBanner={stream.lastScoredBanner}
          onRequestAuth={() => setAuthOpen(true)}
        />
      );
    }
    if (key === "chat") {
      return (
        <ChatPanel
          matchId={activeMatchId}
          messages={stream.chatMessages}
          user={user}
          onRequestAuth={() => setAuthOpen(true)}
        />
      );
    }
    if (key === "ask") {
      return <AskPanel matchId={activeMatchId} />;
    }
    return <LeaderboardPanel leaderboard={stream.leaderboard} user={user} />;
  };

  return (
    <div className="min-h-dvh pb-20 lg:pb-10 lg:pr-[68px]">
      {/* Screen-reader live updates */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {stream.lastWicketAlert?.text ||
          (stream.scorecard
            ? `Score ${stream.scorecard.runs} for ${stream.scorecard.wickets} in ${stream.scorecard.overs} overs`
            : "")}
      </div>

      {/* Top Sticky Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-stadium-950/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <img src="/icon.svg" alt="" className="h-7 w-7 rounded-lg" />
            <div className="leading-none">
              <div className="text-sm font-extrabold tracking-tight text-white">
                Krikbuzz <span className="text-emerald-400">Live</span>
              </div>
              <div className="hidden text-[10px] text-slate-400 sm:block">
                Real-time Cricket &amp; Grounded AI
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Live connection indicator */}
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${connMeta.cls}`}
            >
              <ConnIcon
                className={`h-3 w-3 ${stream.connectionState === "connecting" || stream.connectionState === "reconnecting" ? "animate-spin" : ""}`}
              />
              {connMeta.label}
            </span>

            {/* Bonus: Wicket Push Alerts toggle */}
            <button
              type="button"
              onClick={() => void toggleWicketAlerts()}
              aria-label={wicketAlertsEnabled ? "Mute wicket notifications" : "Enable wicket notifications"}
              title={wicketAlertsEnabled ? "Wicket alerts ON" : "Enable wicket alerts"}
              className={`rounded-lg border p-1.5 transition ${
                wicketAlertsEnabled
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  : "border-slate-700 bg-slate-900 text-slate-400 hover:text-white"
              }`}
            >
              {wicketAlertsEnabled ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
            </button>

            {/* Auth control */}
            {user ? (
              <div className="flex items-center gap-1.5">
                <span className="hidden rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 ring-1 ring-slate-700 sm:inline-flex">
                  {user.name}
                  {user.role === "admin" && (
                    <span className="ml-1.5 rounded bg-amber-500/20 px-1 text-[10px] font-bold text-amber-300">
                      ADMIN
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  title="Sign out"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content — wide broadcast canvas */}
      <main className="mx-auto max-w-[1440px] px-3 pt-4 sm:px-5">
        {/* Men's & Women's International Match Switcher */}
        <MatchSelector
          matches={matchesList}
          activeMatchId={activeMatchId}
          filter={categoryFilter}
          onFilterChange={setCategoryFilter}
          onSelectMatch={(id) => {
            setActiveMatchId(id);
            setMobileTab("live");
          }}
        />

        {/* Offline cached banner */}
        {stream.isOfflineCache && (
          <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
            <span>
              <strong>Offline mode:</strong> Showing cached scorecard. Missed balls will replay automatically when you reconnect.
            </span>
          </div>
        )}

        {/* Prediction scored toast bar */}
        {stream.lastScoredBanner && (
          <div className="mb-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-200">
            🎯 {stream.lastScoredBanner}
          </div>
        )}

        {/* Wicket / notification toast */}
        {toast && (
          <div
            role="status"
            className="fixed bottom-20 left-1/2 z-40 w-[92%] max-w-md -translate-x-1/2 rounded-xl border border-red-400/40 bg-slate-900/95 px-4 py-2.5 text-xs font-semibold text-white shadow-2xl backdrop-blur lg:bottom-6"
          >
            {toast}
          </div>
        )}

        {/* Loading skeleton */}
        {stream.loading && (
          <div className="space-y-4">
            <div className="h-60 animate-pulse rounded-2xl bg-slate-900" />
            <div className="h-64 animate-pulse rounded-2xl bg-slate-900" />
          </div>
        )}

        {/* Error state */}
        {!stream.loading && stream.error && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center">
            <p className="text-sm font-semibold text-red-200">{stream.error}</p>
            <button
              type="button"
              onClick={() => void stream.refreshSnapshot()}
              className="mt-3 rounded-xl bg-red-500 px-4 py-2 text-xs font-bold text-white hover:bg-red-400"
            >
              Retry Connection
            </button>
          </div>
        )}

        {/* Loaded dashboard — wide full-width scorecard + collapsible right-side drawer */}
        {!stream.loading && stream.match && stream.scorecard && (
          <div className="space-y-4">
            {/* Wide primary match centre column */}
            <div className={`space-y-4 ${mobileTab === "live" ? "block" : "hidden lg:block"}`}>
              <ScoreboardCard
                match={stream.match}
                scorecard={stream.scorecard}
                inningsSummaries={stream.inningsSummaries}
                latestBall={latestBall}
                eventBanner={eventBanner}
                onSelectPlayer={setSelectedPlayer}
              />

              <MatchConditionsCard
                match={stream.match}
                scorecard={stream.scorecard}
                onSelectPlayer={setSelectedPlayer}
              />

              {user?.role === "admin" && <AdminControls matchId={activeMatchId} />}

              <div className="grid gap-4 xl:grid-cols-12">
                <div className="xl:col-span-6">
                  <ScorecardTables
                    match={stream.match}
                    scorecard={stream.scorecard}
                    onSelectPlayer={setSelectedPlayer}
                  />
                </div>
                <div className="xl:col-span-6">
                  <BallFeed balls={stream.balls} />
                </div>
              </div>
            </div>

            {/* Mobile dedicated interactive tab panel */}
            <aside className={`${mobileTab !== "live" ? "block" : "hidden"} lg:hidden`} aria-label="Match interactions">
              <div className="mb-3 flex items-center justify-between rounded-xl border border-slate-800 bg-stadium-900 px-3 py-2 text-xs">
                <span className="font-semibold text-slate-200">
                  {stream.scorecard.activeInnings.battingTeam}
                </span>
                <span className="tabular font-bold text-emerald-300">
                  {stream.scorecard.runs}/{stream.scorecard.wickets} ({stream.scorecard.overs})
                </span>
              </div>

              <div className="crex-card rounded-2xl p-4">
                {mobileTab !== "live" && renderInteractivePanel(mobileTab)}
              </div>
            </aside>
          </div>
        )}
      </main>

      {/* Desktop Right-Side Vertical Toggle Rail (Predict / Chat / Ask AI / Ranks) */}
      <aside
        aria-label="Quick interaction dock"
        className="fixed bottom-0 right-0 top-14 z-30 hidden w-[68px] flex-col items-center gap-2 border-l border-slate-800/90 bg-stadium-950/92 py-4 backdrop-blur-md lg:flex"
      >
        {sideTabs.map(({ key, label, Icon }) => {
          const isActive = drawerOpen && desktopTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => toggleDesktopDrawer(key)}
              aria-pressed={isActive}
              title={isActive ? `Close ${label}` : `Open ${label}`}
              className={`group relative flex w-14 flex-col items-center gap-1 rounded-xl py-2.5 text-[10px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                isActive
                  ? "bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/25"
                  : "text-slate-400 hover:bg-slate-800/80 hover:text-white"
              }`}
            >
              {isActive && (
                <span className="absolute -left-[7px] top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-emerald-400" />
              )}
              <Icon className="h-4 w-4" />
              <span>{label}</span>
              {key === "chat" && stream.chatMessages.length > 0 && !isActive && (
                <span className="absolute right-2 top-1.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-stadium-950" />
              )}
            </button>
          );
        })}
      </aside>

      {/* Desktop Slide-Out Right Drawer */}
      {!stream.loading && stream.scorecard && (
        <>
          {drawerOpen && (
            <div
              className="fixed inset-0 top-14 z-30 hidden bg-black/30 backdrop-blur-[1px] lg:block"
              onClick={() => setDrawerOpen(false)}
              aria-hidden="true"
            />
          )}
          <div
            role="complementary"
            aria-label={`${desktopTab} panel`}
            aria-hidden={!drawerOpen}
            className={`fixed bottom-0 right-[68px] top-14 z-40 hidden w-[390px] max-w-[calc(100vw-80px)] flex-col border-l border-slate-700/80 bg-stadium-900/98 shadow-2xl shadow-black/70 backdrop-blur-xl transition-transform duration-300 ease-out lg:flex ${
              drawerOpen ? "translate-x-0" : "pointer-events-none translate-x-[115%]"
            }`}
          >
            {/* Drawer Header + inline tab switcher + close toggle */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-800/90 px-4 py-3">
              <div role="tablist" className="grid flex-1 grid-cols-4 gap-1 rounded-xl bg-slate-950/90 p-1">
                {sideTabs.map(({ key, label, Icon }) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={desktopTab === key}
                    onClick={() => setDesktopTab(key)}
                    className={`inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                      desktopTab === key
                        ? "bg-emerald-500 text-slate-950"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    <span className="truncate">{label}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Collapse right panel"
                title="Collapse panel (Esc)"
                className="shrink-0 rounded-lg border border-slate-700/80 bg-slate-950/80 p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <PanelRightClose className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Drawer Body */}
            <div className="flex-1 overflow-y-auto p-4">
              {renderInteractivePanel(desktopTab)}
            </div>
          </div>
        </>
      )}

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Primary navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-800/90 bg-stadium-950/95 backdrop-blur-md lg:hidden"
      >
        <div className="grid grid-cols-5">
          {[
            { key: "live" as const, label: "Live", Icon: Activity },
            { key: "predict" as const, label: "Predict", Icon: Target },
            { key: "chat" as const, label: "Chat", Icon: MessageSquare },
            { key: "ask" as const, label: "Ask AI", Icon: Sparkles },
            { key: "ranks" as const, label: "Ranks", Icon: Award }
          ].map(({ key, label, Icon }) => {
            const active = mobileTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setMobileTab(key)}
                className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition ${
                  active ? "text-emerald-400" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "stroke-[2.5]" : ""}`} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthenticated={(u) => {
          setUser(u);
          showToast(`Welcome, ${u.name}!`);
        }}
      />

      {stream.match && stream.scorecard && (
        <PlayerModal
          selected={selectedPlayer}
          match={stream.match}
          scorecard={stream.scorecard}
          onClose={() => setSelectedPlayer(null)}
        />
      )}
    </div>
  );
}
