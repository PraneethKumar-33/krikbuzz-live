import { useCallback, useEffect, useRef, useState } from "react";
import {
  Activity,
  Award,
  Bell,
  BellOff,
  LogIn,
  LogOut,
  MessageSquare,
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
import { FixturesView } from "./components/FixturesView";
import { LeaderboardPanel } from "./components/LeaderboardPanel";
import { MatchConditionsCard } from "./components/MatchConditionsCard";
import { MatchHistoryView } from "./components/MatchHistoryView";
import { MatchSelector, type MatchFilterKey } from "./components/MatchSelector";
import { MoreMenu } from "./components/MoreMenu";
import { NewsView } from "./components/NewsView";
import { PlayerModal, type SelectedPlayerRef } from "./components/PlayerModal";
import { PredictionsPanel } from "./components/PredictionsPanel";
import { ScoreboardCard } from "./components/ScoreboardCard";
import { ScorecardTables } from "./components/ScorecardTables";
import { SeriesView } from "./components/SeriesView";
import { StatsCornerView } from "./components/StatsCornerView";
import { TablesAndRankingsView } from "./components/TablesAndRankingsView";
import { TeamsView } from "./components/TeamsView";
import { ThemeMenu } from "./components/ThemeMenu";
import { useMatchStream } from "./hooks/useMatchStream";
import { useTheme } from "./hooks/useTheme";
import { api, clearAuth, getStoredUser } from "./lib/api";
import type { Ball, MatchListItem, User } from "./types";

type TabKey = "live" | "predict" | "chat" | "ask" | "ranks";
type SideTabKey = "predict" | "chat" | "ask" | "ranks";
type MainViewKey =
  | "live"
  | "series"
  | "teams"
  | "fixtures"
  | "stats"
  | "rankings"
  | "news"
  | "tables"
  | "results";

const DEFAULT_MATCH_ID = "demo";

export default function App() {
  const [user, setUser] = useState<User | null>(() => getStoredUser());
  const theme = useTheme();
  const [authOpen, setAuthOpen] = useState(false);
  const [mainView, setMainView] = useState<MainViewKey>("live");
  const [activeMatchId, setActiveMatchId] = useState(DEFAULT_MATCH_ID);
  const [formatFilter, setFormatFilter] = useState<MatchFilterKey>("all");
  const [matchesList, setMatchesList] = useState<MatchListItem[]>([]);
  const [mobileTab, setMobileTab] = useState<TabKey>("live");
  const [desktopTab, setDesktopTab] = useState<SideTabKey>("predict");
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

  const sendSystemNotification = useCallback(
    async (title: string, body: string, tag: string) => {
      if (!("Notification" in window) || Notification.permission !== "granted") return;

      const options: NotificationOptions & { vibrate?: number[]; renotify?: boolean } = {
        body,
        icon: "/icon-192.png",
        badge: "/icon-192.png",
        tag,
        renotify: true,
        silent: false,
        requireInteraction: false,
        vibrate: [200, 100, 200],
        data: { url: window.location.pathname || "/" }
      };

      // Prefer Service Worker registration (delivers to Android notification bar & Windows Notification Center
      // even when user switches to another browser tab or minimizes the window).
      if ("serviceWorker" in navigator) {
        try {
          const reg = await Promise.race([
            navigator.serviceWorker.ready,
            new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 600))
          ]);
          if (reg && reg.active) {
            await reg.showNotification(title, options);
            return;
          }
        } catch {
          // Fall through to standard Notification API below
        }
      }

      try {
        const n = new Notification(title, {
          body,
          icon: "/icon-192.png",
          tag,
          silent: false
        });
        n.onclick = () => {
          window.focus();
          n.close();
        };
      } catch {
        // Browser may restrict constructor outside SW on mobile; handled above when SW active
      }
    },
    []
  );

  const handleWicket = useCallback(
    (ball: Ball) => {
      const body = `${ball.dismissedBatter || ball.batter} out (${(ball.wicketType || "out").replace(/_/g, " ")}) · ${ball.battingTeam} ${ball.scoreAfter}/${ball.wicketsAfter} (${ball.oversDisplay})`;
      showToast(`WICKET! ${body}`);

      if (!wicketAlertsEnabled) return;
      void sendSystemNotification("WICKET! — Krikbuzz Live", body, `wicket-${ball.matchId}-${ball.seq}`);
    },
    [wicketAlertsEnabled, showToast, sendSystemNotification]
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
      // Default ON once browser permission is granted (unless user explicitly muted it).
      setWicketAlertsEnabled(localStorage.getItem("krikbuzz_wicket_alerts") !== "0");
    }
  }, []);

  // Also fire an OS notification-bar alert on match result / innings break
  const lastResultKeyRef = useRef<string>("");
  useEffect(() => {
    if (!wicketAlertsEnabled || !stream.match || !stream.scorecard) return;
    const key = `${stream.match.id}:${stream.match.loopNumber}:${stream.scorecard.resultText || ""}`;
    if (!stream.scorecard.resultText || lastResultKeyRef.current === key) return;
    lastResultKeyRef.current = key;
    void sendSystemNotification(
      "Match Update — Krikbuzz Live",
      stream.scorecard.resultText,
      `result-${stream.match.id}-${stream.match.loopNumber}`
    );
  }, [wicketAlertsEnabled, stream.match, stream.scorecard, sendSystemNotification]);

  const toggleWicketAlerts = async () => {
    if (!("Notification" in window)) {
      showToast("Browser notifications are not supported here (in-app wicket alerts stay active).");
      return;
    }
    if (wicketAlertsEnabled) {
      setWicketAlertsEnabled(false);
      localStorage.setItem("krikbuzz_wicket_alerts", "0");
      showToast("System notification alerts muted.");
      return;
    }
    const perm =
      Notification.permission === "granted"
        ? "granted"
        : await Notification.requestPermission();
    if (perm === "granted") {
      setWicketAlertsEnabled(true);
      localStorage.setItem("krikbuzz_wicket_alerts", "1");
      showToast("Notification bar alerts ON! Sent a test notification.");
      void sendSystemNotification(
        "Alerts Enabled — Krikbuzz Live",
        "You'll now receive wicket & match result alerts right in your notification bar.",
        "krikbuzz-alerts-enabled"
      );
    } else {
      showToast("Notification permission blocked. Allow notifications in browser site settings to get OS bar alerts.");
    }
  };

  const handleLogout = () => {
    clearAuth();
    setUser(null);
    showToast("Signed out.");
  };

  const openLiveMatch = (matchId: string) => {
    setActiveMatchId(matchId);
    setMainView("live");
    setMobileTab("live");
  };

  const connMeta = {
    live: { label: "Live", cls: "bg-[#FF3B30]/15 text-[#FF3B30] ring-[#FF3B30]/40", Icon: Wifi },
    connecting: { label: "Syncing", cls: "bg-[#0057FF]/15 text-[#3378FF] ring-[#0057FF]/40", Icon: RefreshCw },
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

  // Exact CREX Image 1 navbar order
  const navItems: Array<{ key: MainViewKey; label: string }> = [
    { key: "live", label: "Home" },
    { key: "series", label: "Series" },
    { key: "teams", label: "Teams" },
    { key: "fixtures", label: "Fixtures" },
    { key: "stats", label: "Stats Corner" },
    { key: "rankings", label: "Rankings" },
    { key: "news", label: "News" }
  ];

  const mobileStripItems: Array<{ key: MainViewKey; label: string }> = [
    { key: "live", label: "Home" },
    { key: "series", label: "Series" },
    { key: "teams", label: "Teams" },
    { key: "fixtures", label: "Fixtures" },
    { key: "stats", label: "Stats" },
    { key: "rankings", label: "Rankings" },
    { key: "news", label: "News" },
    { key: "tables", label: "Tables" },
    { key: "results", label: "Results" }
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
    <div className="min-h-dvh bg-[#0F141A] pb-20 lg:pb-10">
      {/* Screen-reader live updates */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {stream.lastWicketAlert?.text ||
          (stream.scorecard
            ? `Score ${stream.scorecard.runs} for ${stream.scorecard.wickets} in ${stream.scorecard.overs} overs`
            : "")}
      </div>

      {/* Exact CREX Clean Matte Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#141B23]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-3 sm:px-6">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => {
              setMainView("live");
              setMobileTab("live");
            }}
            className="flex shrink-0 items-center gap-2 text-left"
          >
            <img
              src="/icon.svg?v=2"
              alt="Krikbuzz Live helicopter shot emblem"
              className="h-8 w-8 rounded-lg ring-1 ring-[#00A260]/40"
            />
            <span className="text-base font-extrabold tracking-tight text-white">
              KRIK<span className="text-[#00A260]">BUZZ</span>
            </span>
          </button>

          {/* Center CREX Navigation: Home · Series · Teams · Fixtures · Stats Corner · Rankings · News · More ▾ */}
          <nav aria-label="Main navigation" className="hidden items-center gap-5 lg:flex xl:gap-6">
            {navItems.map((item) => {
              const active = mainView === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setMainView(item.key)}
                  className={`relative whitespace-nowrap py-4 text-sm font-semibold transition focus:outline-none ${
                    active ? "text-white" : "text-slate-400 hover:text-slate-100"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#0057FF]" />
                  )}
                </button>
              );
            })}

            <MoreMenu
              activeKey={mainView}
              themeMode={theme.mode}
              onChangeTheme={theme.setMode}
              onOpenTables={() => setMainView("tables")}
              onOpenResults={() => setMainView("results")}
            />
          </nav>

          {/* Right compact status & auth controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ring-1 sm:px-2.5 sm:text-[11px] ${connMeta.cls}`}
            >
              <ConnIcon
                className={`h-3 w-3 ${stream.connectionState === "connecting" || stream.connectionState === "reconnecting" ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">{connMeta.label}</span>
            </span>

            <button
              type="button"
              onClick={() => void toggleWicketAlerts()}
              aria-label={wicketAlertsEnabled ? "Mute wicket notifications" : "Enable wicket notifications"}
              title={wicketAlertsEnabled ? "Wicket alerts ON" : "Enable wicket alerts"}
              className={`rounded-lg border p-1.5 transition ${
                wicketAlertsEnabled
                  ? "border-[#00A260]/50 bg-[#00A260]/15 text-[#00A260]"
                  : "border-white/10 bg-[#0F141A] text-slate-400 hover:text-white"
              }`}
            >
              {wicketAlertsEnabled ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
            </button>

            {/* Mobile/tablet theme switcher (desktop already has Theme inside More ▾) */}
            <div className="lg:hidden">
              <ThemeMenu mode={theme.mode} resolved={theme.resolved} onChange={theme.setMode} />
            </div>

            {user ? (
              <div className="flex items-center gap-1.5">
                <span className="hidden rounded-lg bg-[#0F141A] px-2 py-1 text-xs font-medium text-slate-200 ring-1 ring-white/10 xl:inline-flex">
                  {user.name}
                  {user.role === "admin" && (
                    <span className="ml-1.5 rounded bg-[#EDD500]/20 px-1 text-[10px] font-bold text-[#EDD500]">
                      ADMIN
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  title="Sign out"
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#0F141A] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white"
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

        {/* Mobile/tablet scrollable section bar giving full access to every CREX page */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-t border-white/[0.06] px-3 py-2 lg:hidden">
          {mobileStripItems.map((item) => {
            const active = mainView === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setMainView(item.key);
                  if (item.key === "live") setMobileTab("live");
                }}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                  active
                    ? "bg-[#0057FF] text-white"
                    : "bg-[#0F141A] text-slate-300 ring-1 ring-white/10"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="mx-auto max-w-[1440px] px-3 pt-4 sm:px-6">
        {mainView === "series" && <SeriesView onOpenLiveMatch={openLiveMatch} />}

        {mainView === "teams" && <TeamsView onSelectPlayer={setSelectedPlayer} />}

        {mainView === "fixtures" && (
          <FixturesView
            matches={matchesList}
            onOpenLiveMatch={openLiveMatch}
            onSelectPlayer={setSelectedPlayer}
          />
        )}

        {mainView === "stats" && <StatsCornerView onSelectPlayer={setSelectedPlayer} />}

        {mainView === "news" && <NewsView />}

        {mainView === "results" && <MatchHistoryView onSelectPlayer={setSelectedPlayer} />}

        {(mainView === "tables" || mainView === "rankings") && (
          <TablesAndRankingsView
            initialSection={mainView === "rankings" ? "rankings" : "tables"}
            onSelectPlayer={setSelectedPlayer}
          />
        )}

        {/* CREX Home / Live Match Centre View */}
        <div className={mainView === "live" ? "block" : "hidden"}>
          {/* Iconic CREX Top Matches Horizontal Strip */}
          <MatchSelector
            matches={matchesList}
            activeMatchId={activeMatchId}
            filter={formatFilter}
            onFilterChange={setFormatFilter}
            onSelectMatch={openLiveMatch}
            onOpenResults={() => setMainView("results")}
          />

          {stream.isOfflineCache && (
            <div className="mb-3 rounded-xl border border-[#EDD500]/40 bg-[#EDD500]/10 px-3 py-2 text-xs text-[#EDD500]">
              <strong>Offline mode:</strong> Showing cached scorecard. Missed balls will replay automatically when you reconnect.
            </div>
          )}

          {stream.lastScoredBanner && (
            <div className="mb-3 rounded-xl border border-[#00A260]/40 bg-[#00A260]/10 px-3 py-2 text-xs font-medium text-[#B6FF2E]">
              🎯 {stream.lastScoredBanner}
            </div>
          )}

          {stream.loading && (
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <div className="h-60 animate-pulse rounded-2xl bg-[#18202A]" />
                <div className="h-64 animate-pulse rounded-2xl bg-[#18202A]" />
              </div>
              <div className="hidden h-96 animate-pulse rounded-2xl bg-[#18202A] lg:col-span-4 lg:block" />
            </div>
          )}

          {!stream.loading && stream.error && (
            <div className="rounded-2xl border border-[#FF3B30]/40 bg-[#FF3B30]/10 p-6 text-center">
              <p className="text-sm font-semibold text-white">{stream.error}</p>
              <button
                type="button"
                onClick={() => void stream.refreshSnapshot()}
                className="mt-3 rounded-xl bg-[#FF3B30] px-4 py-2 text-xs font-bold text-white"
              >
                Retry Connection
              </button>
            </div>
          )}

          {!stream.loading && stream.match && stream.scorecard && (
            <div className="grid gap-4 lg:grid-cols-12">
              {/* Left Main Broadcast Column */}
              <div
                className={`space-y-4 lg:col-span-8 ${
                  mobileTab === "live" ? "block" : "hidden lg:block"
                }`}
              >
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
                  <div className="xl:col-span-7">
                    <ScorecardTables
                      match={stream.match}
                      scorecard={stream.scorecard}
                      onSelectPlayer={setSelectedPlayer}
                    />
                  </div>
                  <div className="xl:col-span-5">
                    <BallFeed balls={stream.balls} />
                  </div>
                </div>
              </div>

              {/* Right Column — Always-Visible Predict / Chat / Ask AI / Ranks Card */}
              <aside
                className={`lg:col-span-4 ${
                  mobileTab !== "live" ? "block" : "hidden lg:block"
                }`}
                aria-label="Predictions, Fan Chat, Ask AI and Leaderboard"
              >
                <div className="mb-3 flex items-center justify-between rounded-xl border border-white/10 bg-[#18202A] px-3 py-2 text-xs lg:hidden">
                  <span className="font-semibold text-slate-200">
                    {stream.scorecard.activeInnings.battingTeam}
                  </span>
                  <span className="tabular font-bold text-[#00A260]">
                    {stream.scorecard.runs}/{stream.scorecard.wickets} ({stream.scorecard.overs})
                  </span>
                </div>

                <div className="crex-card sticky top-[4.5rem] rounded-2xl p-4">
                  <div
                    role="tablist"
                    className="mb-4 hidden grid-cols-4 gap-1 rounded-xl bg-[#0F141A] p-1 lg:grid"
                  >
                    {sideTabs.map(({ key, label, Icon }) => (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={desktopTab === key}
                        onClick={() => setDesktopTab(key)}
                        className={`inline-flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00A260] ${
                          desktopTab === key
                            ? "bg-[#00A260] text-white shadow-sm shadow-[#00A260]/30"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="hidden lg:block">{renderInteractivePanel(desktopTab)}</div>

                  <div className="lg:hidden">
                    {mobileTab !== "live" && renderInteractivePanel(mobileTab)}
                  </div>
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
          className="fixed bottom-20 left-1/2 z-40 w-[92%] max-w-md -translate-x-1/2 rounded-xl border border-[#FF3B30]/60 bg-[#18202A]/95 px-4 py-2.5 text-xs font-semibold text-white shadow-2xl backdrop-blur lg:bottom-auto lg:left-auto lg:right-5 lg:top-[4.25rem] lg:translate-x-0"
        >
          {toast}
        </div>
      )}

      {/* Mobile Bottom Navigation for Live Match Actions */}
      <nav
        aria-label="Primary navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-white/[0.08] bg-[#141B23]/95 backdrop-blur-md lg:hidden"
      >
        <div className="grid grid-cols-5">
          {[
            { key: "live" as const, label: "Live", Icon: Activity },
            { key: "predict" as const, label: "Predict", Icon: Target },
            { key: "chat" as const, label: "Chat", Icon: MessageSquare },
            { key: "ask" as const, label: "Ask AI", Icon: Sparkles },
            { key: "ranks" as const, label: "Ranks", Icon: Award }
          ].map(({ key, label, Icon }) => {
            const active = mainView === "live" && mobileTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setMainView("live");
                  setMobileTab(key);
                }}
                className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition ${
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
