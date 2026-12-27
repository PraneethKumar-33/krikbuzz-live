import { useMemo, useState } from "react";
import { MapPin, Search, Shield, Trophy, X } from "lucide-react";
import { TEAMS_DIRECTORY, type TeamDirectoryEntry } from "../data/crexSections";
import { PlayerAvatar } from "./PlayerAvatar";
import type { SelectedPlayerRef } from "./PlayerModal";
import { TeamFlag } from "./TeamFlag";

interface Props {
  onSelectPlayer: (player: SelectedPlayerRef) => void;
}

const TEAM_CATEGORIES = ["All", "International", "Women", "IPL", "BBL", "SA20", "WPL"] as const;

export function TeamsView({ onSelectPlayer }: Props) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof TEAM_CATEGORIES)[number]>("All");
  const [activeTeam, setActiveTeam] = useState<TeamDirectoryEntry | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TEAMS_DIRECTORY.filter((team) => {
      const okCat = category === "All" || team.category === category;
      const okQuery =
        !q ||
        team.name.toLowerCase().includes(q) ||
        team.short.toLowerCase().includes(q) ||
        team.category.toLowerCase().includes(q);
      return okCat && okQuery;
    });
  }, [query, category]);

  return (
    <section aria-label="Cricket teams directory" className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-9 space-y-4">
        {/* Search bar (Exact CREX Image 3) */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Team"
              aria-label="Search team"
              className="w-full rounded-xl border border-white/10 bg-[#18202A] py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-400 focus:border-[#0057FF] focus:outline-none focus:ring-1 focus:ring-[#0057FF]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {TEAM_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  category === cat
                    ? "bg-[#0057FF] text-white"
                    : "bg-[#18202A] text-slate-300 ring-1 ring-white/10 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Clean 2-column CREX bordered directory grid */}
        {filtered.length === 0 ? (
          <div className="crex-card rounded-2xl p-8 text-center text-sm text-slate-400">
            No teams found matching &ldquo;{query}&rdquo;.
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#18202A]">
            <div className="grid grid-cols-1 sm:grid-cols-2">
              {filtered.map((team, idx) => (
                <button
                  key={`${team.category}-${team.name}`}
                  type="button"
                  onClick={() => setActiveTeam(team)}
                  className={`group flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4 text-left transition hover:bg-white/[0.04] ${
                    idx % 2 === 0 ? "sm:border-r sm:border-white/[0.07]" : ""
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-3.5">
                    <TeamFlag shortName={team.short} size="lg" />
                    <span className="truncate text-sm font-semibold text-white group-hover:text-[#00A260]">
                      {team.name}
                    </span>
                  </span>
                  <span className="shrink-0 rounded-md bg-[#0F141A] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {team.category}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right clean info rail matching CREX layout */}
      <aside className="hidden lg:col-span-3 lg:block lg:border-l lg:border-white/[0.08] lg:pl-6">
        <div className="sticky top-[4.5rem] space-y-4">
          <div className="crex-card rounded-2xl p-4 space-y-2">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-white">
              <Shield className="h-4 w-4 text-[#00A260]" />
              Teams Directory
            </h2>
            <p className="text-xs leading-relaxed text-slate-400">
              Browse {TEAMS_DIRECTORY.length} international men&apos;s, women&apos;s, IPL, BBL, SA20 &amp; WPL teams. Click any team to inspect key players, captains, home grounds, and trophies.
            </p>
            <div className="grid grid-cols-2 gap-2 pt-2 text-center text-xs">
              <div className="rounded-xl bg-[#0F141A] p-2.5">
                <div className="tabular text-base font-black text-white">15</div>
                <div className="text-[10px] text-slate-400">Int&apos;l Sides</div>
              </div>
              <div className="rounded-xl bg-[#0F141A] p-2.5">
                <div className="tabular text-base font-black text-[#00A260]">29</div>
                <div className="text-[10px] text-slate-400">Franchises</div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Team Profile & Squad Modal */}
      {activeTeam && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeTeam.name}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setActiveTeam(null)}
        >
          <div
            className="crex-card max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-2xl p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5">
              <div className="flex items-center gap-3">
                <TeamFlag shortName={activeTeam.short} size="lg" />
                <div>
                  <h3 className="text-lg font-extrabold text-white">{activeTeam.name}</h3>
                  <p className="text-xs text-slate-400">{activeTeam.category}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTeam(null)}
                aria-label="Close team modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-2 text-xs sm:grid-cols-2">
              <div className="rounded-xl bg-[#0F141A] p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Captain</div>
                <div className="mt-1 font-bold text-white">{activeTeam.captain}</div>
              </div>
              <div className="rounded-xl bg-[#0F141A] p-3">
                <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <MapPin className="h-3 w-3" />
                  Home Ground
                </div>
                <div className="mt-1 font-bold text-white">{activeTeam.homeGround}</div>
              </div>
              <div className="rounded-xl bg-[#0F141A] p-3 sm:col-span-2">
                <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#EDD500]">
                  <Trophy className="h-3 w-3" />
                  Honours
                </div>
                <div className="mt-1 font-bold text-white">{activeTeam.titles}</div>
              </div>
            </div>

            <div className="mt-4">
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                Key Squad Players (click for stats)
              </h4>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {activeTeam.squad.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => {
                      onSelectPlayer({
                        name: p.name,
                        teamName: activeTeam.name,
                        teamShort: activeTeam.short
                      });
                      setActiveTeam(null);
                    }}
                    className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#0F141A] px-3 py-2 text-left transition hover:border-[#00A260]/60"
                  >
                    <PlayerAvatar name={p.name} teamShort={activeTeam.short} size="sm" />
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-bold text-white">{p.name}</span>
                      <span className="block text-[10px] text-slate-400">{p.role}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
