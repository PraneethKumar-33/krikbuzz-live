import { useState } from "react";
import { Award, LayoutGrid, MessageSquare, Sparkles, Target, X } from "lucide-react";

type SideTabKey = "predict" | "chat" | "ask" | "ranks";

interface Props {
  drawerOpen: boolean;
  activeTab: SideTabKey;
  hasChatActivity: boolean;
  onSelectTab: (tab: SideTabKey) => void;
}

const HUB_ITEMS: Array<{
  key: SideTabKey;
  label: string;
  desc: string;
  accent: string;
  Icon: typeof Target;
}> = [
  {
    key: "predict",
    label: "Predict",
    desc: "Pick next over runs (+10 / +3 pts)",
    accent: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
    Icon: Target
  },
  {
    key: "chat",
    label: "Chat",
    desc: "Live AI-moderated fan chat",
    accent: "bg-sky-500/15 text-sky-300 ring-sky-500/30",
    Icon: MessageSquare
  },
  {
    key: "ask",
    label: "Ask AI",
    desc: "Grounded match stats & Q&A",
    accent: "bg-violet-500/15 text-violet-300 ring-violet-500/30",
    Icon: Sparkles
  },
  {
    key: "ranks",
    label: "Ranks",
    desc: "Live fan prediction leaderboard",
    accent: "bg-amber-500/15 text-amber-300 ring-amber-500/30",
    Icon: Award
  }
];

/**
 * Floating bottom-right corner toggle button that expands into an explanatory menu
 * for Predict, Chat, Ask AI, and Ranks — keeping the main scoreboard 100% full width.
 */
export function FloatingHubButton({
  drawerOpen,
  activeTab,
  hasChatActivity,
  onSelectTab
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handlePick = (tab: SideTabKey) => {
    setMenuOpen(false);
    onSelectTab(tab);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 hidden flex-col items-end gap-2.5 lg:flex">
      {/* Expanded quick menu */}
      {menuOpen && (
        <div
          role="menu"
          aria-label="Match Hub actions"
          className="w-72 animate-ball-in rounded-2xl border border-slate-700/80 bg-stadium-900/98 p-2 shadow-2xl shadow-black/75 backdrop-blur-xl"
        >
          <div className="mb-1.5 flex items-center justify-between px-2.5 pt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <span>Match Hub</span>
            <span className="text-emerald-400">Click to open</span>
          </div>
          <div className="space-y-1">
            {HUB_ITEMS.map(({ key, label, desc, accent, Icon }) => {
              const selected = drawerOpen && activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="menuitem"
                  onClick={() => handlePick(key)}
                  className={`flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                    selected
                      ? "bg-emerald-500/15 ring-1 ring-emerald-500/40"
                      : "hover:bg-slate-800/80"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ${accent}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-bold text-white">{label}</span>
                    <span className="block truncate text-[11px] text-slate-400">{desc}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Corner floating trigger button */}
      <button
        type="button"
        onClick={() => setMenuOpen((v) => !v)}
        aria-expanded={menuOpen}
        aria-label={menuOpen ? "Close Match Hub menu" : "Open Match Hub menu"}
        className={`relative inline-flex items-center gap-2 rounded-full px-4 py-3 text-xs font-bold shadow-2xl transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 ${
          menuOpen || drawerOpen
            ? "bg-slate-900 text-emerald-300 ring-2 ring-emerald-400/70"
            : "bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 hover:scale-[1.03] shadow-emerald-500/30"
        }`}
      >
        {menuOpen ? (
          <>
            <X className="h-4 w-4" />
            <span>Close</span>
          </>
        ) : (
          <>
            <LayoutGrid className="h-4 w-4" />
            <span>Match Hub</span>
            <span className="rounded-full bg-black/20 px-1.5 py-0.5 text-[10px] font-extrabold">
              4
            </span>
          </>
        )}
        {hasChatActivity && !menuOpen && !drawerOpen && (
          <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-sky-400 ring-2 ring-stadium-950 animate-pulse" />
        )}
      </button>
    </div>
  );
}
