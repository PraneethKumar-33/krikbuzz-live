import { useCallback, useEffect, useRef, useState } from "react";
import {
  Activity,
  Award,
  Bell,
  BellOff,
  History,
  LogIn,
  LogOut,
  MessageSquare,
  PanelRightClose,
  RefreshCw,
  Sparkles,
  Table2,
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
import { FloatingHubButton } from "./components/FloatingHubButton";
import { LeaderboardPanel } from "./components/LeaderboardPanel";
import { MatchConditionsCard } from "./components/MatchConditionsCard";
import { MatchHistoryView } from "./components/MatchHistoryView";
import { MatchSelector, type MatchFilterKey } from "./components/MatchSelector";
import { PlayerModal, type SelectedPlayerRef } from "./components/PlayerModal";
import { PredictionsPanel } from "./components/PredictionsPanel";
import { ScoreboardCard } from "./components/ScoreboardCard";
import { ScorecardTables } from "./components/ScorecardTables";
import { TablesAndRankingsView } from "./components/TablesAndRankingsView";
import { useMatchStream } from "./hooks/useMatchStream";
import { api, clearAuth, getStoredUser } from "./lib/api";
import type { Ball, MatchListItem, User } from "./types";

type TabKey = "live" | "results" | "tables" | "predict" | "chat" | "ask" | "ranks";
type SideTabKey = "predict" | "chat" | "ask" | "ranks";
type MainViewKey = "live" | "results" | "tables";

const DEFAULT_MATCH_ID = "demo";

export default function App() {
  const [user, setUser] = useState<User | null>(() => getStoredUser());
  const [authOpen, setAuthOpen] = useState(false);
  const [mainView, setMainView] = useState<MainViewKey>("live");
  const [activeMatchId, setActiveMatchId] = useState(DEFAULT_MATCH_ID);
  const [formatFilter, setFormatFilter] = useState<MatchFilterKey>("all");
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
    const timer = window.setInterval(loadMatches, 4500);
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

  useEffect(() => {
    lastAnimatedSeqRef.current = 0;
    setEventBanner(null);
    setSelectedPlayer(null);
  }, [activeMatchId]);

  const latestBall = stream.balls[0] || null;
  useEffect(() => {
    if (!latestBall) return;
    if (lastAnimatedSeqRef.current === 0) {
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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && drawerOpen && !selectedPlayer && !authOpen) {
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, selectedPlayer, authOpen]);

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

  const openHubTab = (tab: SideTabKey) => {
    setDesktopTab(tab);
    setDrawerOpen(true);
  };

  const handleLogout = () => {
    clearAuth();
    setUser(null);
    showToast("Signed out.");
  };

  const connMeta = {
    live: { label: "Live", cls: "bg-[#FF3B30]/15 text-[#FF3B30] ring-[#FF3B30]/40", Icon: Wifi },
    connecting: { label: "Connecting", cls: "bg-[#0057FF]/15 text-[#3378FF] ring-[#0057FF]/40", Icon: RefreshCw },
    reconnecting: { label: "Syncing", cls: "bg-[#EDD500]/15 text-[#EDD500] ring-[#EDD500]/40", Icon: RefreshCw },
    offline: { label: "Offline", cls: "bg-[#FF3B30]/20 text-[#FF3B30] ring-[#FF3B30]/50", Icon: WifiOff }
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
    <div className="min-h-dvh pb-24 lg:pb-16">
      {/* Screen-reader live updates */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {stream.lastWicketAlert?.text ||
          (stream.scorecard
            ? `Score ${stream.scorecard.runs} for ${stream.scorecard.wickets} in ${stream.scorecard.overs} overs`
            : "")}
      </div>

      {/* Top Sticky Navbar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0F141A]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-5">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setMainView("live");
                setMobileTab("live");
              }}
              className="flex items-center gap-2.5 text-left"
            >
              <img
                src="/icon.svg?v=2"
                alt="Krikbuzz Live helicopter shot emblem"
                className="h-9 w-9 rounded-xl shadow-md shadow-[#00A260]/25 ring-1 ring-[#00A260]/40"
              />
              <div className="leading-none">
                <div className="text-sm font-extrabold tracking-tight text-white">
                  Krikbuzz <span className="text-[#00A260]">Live</span>
                </div>
                <div className="hidden text-[10px] text-slate-400 sm:block">
                  Test · ODI · T20I · IPL · BBL · SA20
                </div>
              </div>
            </button>

            {/* Desktop primary nav: Live Matches | Results | Tables & Rankings */}
            <nav aria-label="Section switcher" className="hidden items-center gap-1 rounded-xl bg-[#18202A] p-1 ring-1 ring-white/10 lg:flex">
              <button
                type="button"
                onClick={() => setMainView("live")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  mainView === "live"
                    ? "bg-[#0057FF] text-white shadow-sm shadow-[#0057FF]/30"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Activity className="h-3.5 w-3.5" />
                Live
              </button>
              <button
                type="button"
                onClick={() => setMainView("results")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  mainView === "results"
                    ? "bg-[#0057FF] text-white shadow-sm shadow-[#0057FF]/30"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <History className="h-3.5 w-3.5" />
                Results
              </button>
              <button
                type="button"
                onClick={() => setMainView("tables")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  mainView === "tables"
                    ? "bg-[#0057FF] text-white shadow-sm shadow-[#0057FF]/30"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                Tables &amp; Rankings
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${connMeta.cls}`}
            >
              <ConnIcon
                className={`h-3 w-3 ${stream.connectionState === "connecting" || stream.connectionState === "reconnecting" ? "animate-spin" : ""}`}
              />
              {connMeta.label}
            </span>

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
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0057FF] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#3378FF]"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Full-Width Content Canvas */}
      <main className="mx-auto max-w-[1440px] px-3 pt-4 sm:px-5">
        {/* Previous Matches & Recorded Results View */}
        {(mainView === "results" || mobileTab === "results") && (
          <div className={mobileTab === "results" ? "block" : "hidden lg:block"}>
            <MatchHistoryView onSelectPlayer={setSelectedPlayer} />
          </div>
        )}

        {/* Tables & Rankings View (Desktop nav OR Mobile tab) */}
        {(mainView === "tables" || mobileTab === "tables") && (
          <div className={mobileTab === "tables" ? "block" : "hidden lg:block"}>
            <TablesAndRankingsView onSelectPlayer={setSelectedPlayer} />
          </div>
        )}

        {/* Live Matches View */}
        <div
          className={
            mainView === "live" && mobileTab !== "tables" && mobileTab !== "results"
              ? "block"
              : "hidden"
          }
        >
          <MatchSelector
            matches={matchesList}
            activeMatchId={activeMatchId}
            filter={formatFilter}
            onFilterChange={setFormatFilter}
            onSelectMatch={(id) => {
              setActiveMatchId(id);
              setMobileTab("live");
              setMainView("live");
            }}
          />

          {stream.isOfflineCache && (
            <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              <span>
                <strong>Offline mode:</strong> Showing cached scorecard. Missed balls will replay automatically when you reconnect.
              </span>
            </div>
          )}

          {stream.lastScoredBanner && (
            <div className="mb-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-200">
              🎯 {stream.lastScoredBanner}
            </div>
          )}

          {stream.loading && (
            <div className="space-y-4">
              <div className="h-60 animate-pulse rounded-2xl bg-slate-900" />
              <div className="h-64 animate-pulse rounded-2xl bg-slate-900" />
            </div>
          )}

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

          {!stream.loading && stream.match && stream.scorecard && (
            <div className="space-y-4">
              {/* Full-width Scoreboard + Match Conditions */}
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

              {/* Mobile dedicated interactive panel */}
              <aside
                className={`${
                  mobileTab !== "live" && mobileTab !== "tables" && mobileTab !== "results"
                    ? "block"
                    : "hidden"
                } lg:hidden`}
                aria-label="Match interactions"
              >
                <div className="mb-3 flex items-center justify-between rounded-xl border border-white/10 bg-[#18202A] px-3 py-2 text-xs">
                  <span className="font-semibold text-slate-200">
                    {stream.scorecard.activeInnings.battingTeam}
                  </span>
                  <span className="tabular font-bold text-[#00A260]">
                    {stream.scorecard.runs}/{stream.scorecard.wickets} ({stream.scorecard.overs})
                  </span>
                </div>
                <div className="crex-card rounded-2xl p-4">
                  {mobileTab !== "live" &&
                    mobileTab !== "tables" &&
                    mobileTab !== "results" &&
                    renderInteractivePanel(mobileTab)}
                </div>
              </aside>
            </div>
          )}
        </div>
      </main>

      {/* Wicket / notification toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 z-40 w-[92%] max-w-md -translate-x-1/2 rounded-xl border border-[#FF3B30]/60 bg-[#18202A]/95 px-4 py-2.5 text-xs font-semibold text-white shadow-2xl backdrop-blur lg:bottom-6"
        >
          {toast}
        </div>
      )}

      {/* Desktop Corner Expanding Match Hub Button */}
      <FloatingHubButton
        drawerOpen={drawerOpen}
        activeTab={desktopTab}
        hasChatActivity={stream.chatMessages.length > 0}
        onSelectTab={openHubTab}
      />

      {/* Desktop Slide-Out Right Drawer (opens from corner Match Hub button) */}
      {!stream.loading && stream.scorecard && (
        <>
          {drawerOpen && (
            <div
              className="fixed inset-0 top-14 z-30 hidden bg-black/35 backdrop-blur-[1px] lg:block"
              onClick={() => setDrawerOpen(false)}
              aria-hidden="true"
            />
          )}
          <div
            role="complementary"
            aria-label={`${desktopTab} panel`}
            aria-hidden={!drawerOpen}
            className={`fixed bottom-0 right-0 top-14 z-40 hidden w-[400px] max-w-[95vw] flex-col border-l border-white/10 bg-[#18202A]/98 shadow-2xl shadow-black/75 backdrop-blur-xl transition-transform duration-300 ease-out lg:flex ${
              drawerOpen ? "translate-x-0" : "pointer-events-none translate-x-[105%]"
            }`}
          >
            <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
              <div role="tablist" className="grid flex-1 grid-cols-4 gap-1 rounded-xl bg-[#0F141A] p-1">
                {sideTabs.map(({ key, label, Icon }) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={desktopTab === key}
                    onClick={() => setDesktopTab(key)}
                    className={`inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] ${
                      desktopTab === key
                        ? "bg-[#0057FF] text-white"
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
                aria-label="Close panel"
                title="Close panel (Esc)"
                className="shrink-0 rounded-lg border border-slate-700/80 bg-slate-950/80 p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <PanelRightClose className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 pb-20">
              {renderInteractivePanel(desktopTab)}
            </div>
          </div>
        </>
      )}

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Primary navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-white/[0.08] bg-[#0F141A]/95 backdrop-blur-md lg:hidden"
      >
        <div className="grid grid-cols-6">
          {[
            { key: "live" as const, label: "Live", Icon: Activity },
            { key: "results" as const, label: "Results", Icon: History },
            { key: "tables" as const, label: "Tables", Icon: Table2 },
            { key: "predict" as const, label: "Predict", Icon: Target },
            { key: "chat" as const, label: "Chat", Icon: MessageSquare },
            { key: "ask" as const, label: "Ask AI", Icon: Sparkles }
          ].map(({ key, label, Icon }) => {
            const active = mobileTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setMobileTab(key);
                  if (key === "tables") setMainView("tables");
                  else if (key === "results") setMainView("results");
                  else setMainView("live");
                }}
                className={`flex flex-col items-center gap-1 py-2.5 text-[9px] font-semibold transition ${
                  active ? "text-[#00A260]" : "text-slate-400 hover:text-slate-200"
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
