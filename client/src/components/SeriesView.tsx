import { useMemo, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, MapPin, PlayCircle, X } from "lucide-react";
import { SERIES_LIST, type SeriesEntry } from "../data/crexSections";
import { TeamFlag } from "./TeamFlag";

interface Props {
  onOpenLiveMatch: (matchId: string) => void;
}

function SeriesPoster({
  series,
  size = "card"
}: {
  series: SeriesEntry;
  size?: "card" | "thumb";
}) {
  const dims = size === "card" ? "h-44 w-36 rounded-xl" : "h-12 w-12 rounded-lg";
  return (
    <div
      className={`relative shrink-0 overflow-hidden ring-1 ring-white/15 shadow-lg ${dims}`}
      style={{
        background: `linear-gradient(125deg, ${series.accentA} 0%, ${series.accentA} 48%, ${series.accentB} 52%, ${series.accentB} 100%)`
      }}
    >
      {/* Subtle diagonal stadium gloss */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-white/10" />

      {size === "card" ? (
        <div className="relative flex h-full flex-col items-center justify-between p-3 text-center">
          <span className="rounded bg-black/50 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/90 backdrop-blur-sm">
            {series.badge || series.format}
          </span>

          <div className="flex items-center justify-center gap-2">
            <TeamFlag shortName={series.teamAShort} size="lg" />
            <span className="text-[10px] font-black text-white/80">vs</span>
            <TeamFlag shortName={series.teamBShort} size="lg" />
          </div>

          <div className="w-full rounded-lg bg-black/55 px-1.5 py-1.5 backdrop-blur-sm">
            <div className="truncate text-[11px] font-extrabold leading-tight text-white">
              {series.shortTitle}
            </div>
            <div className="mt-0.5 truncate text-[9px] font-semibold text-[#EDD500]">
              {series.format}
            </div>
          </div>
        </div>
      ) : (
        <div className="relative flex h-full flex-col items-center justify-center gap-0.5 p-1">
          <div className="flex items-center gap-0.5">
            <TeamFlag shortName={series.teamAShort} size="sm" />
          </div>
          <span className="text-[7px] font-black uppercase tracking-tight text-white/95">
            {series.teamBShort}
          </span>
        </div>
      )}
    </div>
  );
}

export function SeriesView({ onOpenLiveMatch }: Props) {
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const [formatFilter, setFormatFilter] = useState<string>("All Formats");
  const [typeFilter, setTypeFilter] = useState<string>("All Series");
  const [activeMonthIdx, setActiveMonthIdx] = useState<number>(0);
  const [selectedSeries, setSelectedSeries] = useState<SeriesEntry | null>(null);

  const featured = useMemo(() => SERIES_LIST.filter((s) => s.featured), []);

  const filtered = useMemo(() => {
    return SERIES_LIST.filter((s) => {
      const okFmt = formatFilter === "All Formats" || s.format === formatFilter;
      const okType = typeFilter === "All Series" || s.seriesType === typeFilter;
      return okFmt && okType;
    });
  }, [formatFilter, typeFilter]);

  const months = useMemo(() => {
    const uniq: string[] = [];
    for (const s of filtered) {
      if (!uniq.includes(s.month)) uniq.push(s.month);
    }
    return uniq;
  }, [filtered]);

  const groupedByMonth = useMemo(() => {
    const map = new Map<string, SeriesEntry[]>();
    for (const s of filtered) {
      const arr = map.get(s.month) || [];
      arr.push(s);
      map.set(s.month, arr);
    }
    return Array.from(map.entries());
  }, [filtered]);

  const scrollCarousel = (dir: -1 | 1) => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  return (
    <section aria-label="Cricket series and schedule" className="grid gap-6 lg:grid-cols-12">
      {/* Main Left Column */}
      <div className="min-w-0 space-y-6 lg:col-span-9">
        {/* Featured Series Poster Carousel (CREX Style) */}
        <div className="relative rounded-2xl border border-white/[0.08] bg-[#18202A] p-4 sm:p-5">
          <button
            type="button"
            onClick={() => scrollCarousel(-1)}
            aria-label="Scroll series left"
            className="absolute left-2 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/75 text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-[#0057FF]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div
            ref={carouselRef}
            className="flex gap-4 overflow-x-auto scroll-smooth px-4 pb-1"
            style={{ scrollbarWidth: "none" }}
          >
            {featured.map((series) => (
              <button
                key={series.id}
                type="button"
                onClick={() => setSelectedSeries(series)}
                className="group flex shrink-0 flex-col items-center text-center transition hover:-translate-y-0.5 focus:outline-none"
              >
                <SeriesPoster series={series} size="card" />
                <span className="mt-2.5 max-w-[144px] truncate text-xs font-bold text-slate-200 group-hover:text-[#00A260]">
                  {series.shortTitle}
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollCarousel(1)}
            aria-label="Scroll series right"
            className="absolute right-2 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/75 text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-[#0057FF]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Cricket Schedule & Fixtures header */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-xl font-extrabold text-white">Cricket Schedule &amp; Fixtures</h1>
              <p className="mt-0.5 text-xs text-slate-400">
                International Men&apos;s, Women&apos;s &amp; T20 franchise series calendar
              </p>
            </div>
            {months.length > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveMonthIdx((i) => Math.max(0, i - 1))}
                  aria-label="Previous month"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#18202A] text-slate-300 transition hover:border-[#0057FF] hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMonthIdx((i) => Math.min(months.length - 1, i + 1))}
                  aria-label="Next month"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#18202A] text-slate-300 transition hover:border-[#0057FF] hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {groupedByMonth.length === 0 ? (
            <div className="crex-card rounded-2xl p-8 text-center text-sm text-slate-400">
              No series match your current filters.
            </div>
          ) : (
            <div className="space-y-6">
              {groupedByMonth.map(([month, list], idx) => (
                <div
                  key={month}
                  className={`space-y-2 ${idx < activeMonthIdx ? "opacity-60" : ""}`}
                >
                  <h2 className="border-b border-white/10 pb-2 text-sm font-bold text-slate-200">
                    {month}
                  </h2>
                  <div className="divide-y divide-white/[0.07]">
                    {list.map((series) => (
                      <button
                        key={series.id}
                        type="button"
                        onClick={() => setSelectedSeries(series)}
                        className="group flex w-full items-center gap-4 py-3.5 text-left transition hover:bg-white/[0.02]"
                      >
                        <SeriesPoster series={series} size="thumb" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-bold text-[#3378FF] group-hover:underline">
                            {series.title}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {series.dateRange}
                            </span>
                            <span>·</span>
                            <span>{series.subtitle}</span>
                          </div>
                        </div>
                        <span className="hidden rounded-lg bg-[#18202A] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-300 ring-1 ring-white/10 sm:inline-block">
                          {series.seriesType}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Sidebar: Filter Fixtures (Exact CREX Layout) */}
      <aside className="lg:col-span-3 lg:border-l lg:border-white/[0.08] lg:pl-6">
        <div className="sticky top-[4.5rem] space-y-5">
          <h2 className="text-sm font-extrabold text-white">Filter Fixtures</h2>

          <div className="space-y-1.5">
            <label htmlFor="series-format-filter" className="text-xs font-semibold text-slate-400">
              Format
            </label>
            <select
              id="series-format-filter"
              value={formatFilter}
              onChange={(e) => {
                setFormatFilter(e.target.value);
                setActiveMonthIdx(0);
              }}
              className="w-full rounded-xl border border-white/15 bg-[#0F141A] px-3 py-2.5 text-xs font-bold text-[#3378FF] focus:border-[#0057FF] focus:outline-none focus:ring-1 focus:ring-[#0057FF]"
            >
              <option>All Formats</option>
              <option>Multi-Format</option>
              <option>Test</option>
              <option>ODI</option>
              <option>T20I</option>
              <option>T20 League</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="series-type-filter" className="text-xs font-semibold text-slate-400">
              Series Type
            </label>
            <select
              id="series-type-filter"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setActiveMonthIdx(0);
              }}
              className="w-full rounded-xl border border-white/15 bg-[#0F141A] px-3 py-2.5 text-xs font-bold text-[#3378FF] focus:border-[#0057FF] focus:outline-none focus:ring-1 focus:ring-[#0057FF]"
            >
              <option>All Series</option>
              <option>International</option>
              <option>Women</option>
              <option>T20 Leagues</option>
            </select>
          </div>

          {(formatFilter !== "All Formats" || typeFilter !== "All Series") && (
            <button
              type="button"
              onClick={() => {
                setFormatFilter("All Formats");
                setTypeFilter("All Series");
                setActiveMonthIdx(0);
              }}
              className="w-full rounded-xl border border-white/10 bg-[#18202A] py-2 text-xs font-bold text-slate-300 transition hover:text-white"
            >
              Reset Filters
            </button>
          )}
        </div>
      </aside>

      {/* Series Schedule Detail Modal */}
      {selectedSeries && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedSeries.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedSeries(null)}
        >
          <div
            className="crex-card max-h-[85dvh] w-full max-w-xl overflow-y-auto rounded-2xl p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
              <div className="flex items-center gap-3">
                <SeriesPoster series={selectedSeries} size="thumb" />
                <div>
                  <h3 className="text-base font-extrabold text-white">{selectedSeries.title}</h3>
                  <p className="text-xs text-slate-400">
                    {selectedSeries.dateRange} · {selectedSeries.subtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSeries(null)}
                aria-label="Close series modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {selectedSeries.matches.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl border border-white/[0.08] bg-[#0F141A] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-slate-300">
                      {m.label} · {m.format}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-bold ${
                        m.status === "Live"
                          ? "bg-[#FF3B30]/15 text-[#FF3B30]"
                          : "bg-[#0057FF]/15 text-[#3378FF]"
                      }`}
                    >
                      {m.status === "Live" ? "● LIVE" : m.date}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-3">
                    <div className="space-y-1 text-xs font-bold text-white">
                      <div className="flex items-center gap-2">
                        <TeamFlag shortName={m.teamAShort} size="sm" />
                        <span>{m.teamA}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <TeamFlag shortName={m.teamBShort} size="sm" />
                        <span>{m.teamB}</span>
                      </div>
                    </div>

                    {m.liveMatchId ? (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenLiveMatch(m.liveMatchId!);
                          setSelectedSeries(null);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#00A260] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#00A260]/90"
                      >
                        <PlayCircle className="h-3.5 w-3.5" />
                        Watch Live
                      </button>
                    ) : (
                      <span className="text-right text-[11px] font-semibold text-slate-300">
                        {m.time}
                      </span>
                    )}
                  </div>

                  <div className="mt-2 flex items-center gap-1 text-[11px] text-slate-400">
                    <MapPin className="h-3 w-3 shrink-0" />
                    {m.venue}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
