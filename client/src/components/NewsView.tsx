import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Clock, X } from "lucide-react";
import { NEWS_ARTICLES, NEWS_CATEGORIES, type NewsArticle, type NewsCategory } from "../data/crexSections";
import { TeamFlag } from "./TeamFlag";

function EditorialArtwork({
  article,
  variant = "hero"
}: {
  article: NewsArticle;
  variant?: "hero" | "thumb" | "card";
}) {
  const heightCls =
    variant === "hero" ? "h-80 sm:h-[420px] w-full rounded-2xl" : variant === "thumb" ? "h-16 w-24 rounded-lg" : "h-36 w-full rounded-xl";

  return (
    <div
      className={`relative shrink-0 overflow-hidden ring-1 ring-white/10 ${heightCls}`}
      style={{
        background: `linear-gradient(135deg, ${article.themeFrom} 0%, ${article.themeTo} 100%)`
      }}
    >
      {/* Dramatic stadium rays */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 75% 25%, ${article.accent}35, transparent 58%)`
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/15" />

      <div className={`relative flex h-full flex-col ${variant === "thumb" ? "items-center justify-center p-2" : "justify-between p-4"}`}>
        {variant === "thumb" ? (
          <div className="flex items-center justify-center gap-1.5">
            {article.teams.map(
              (t) => t && <TeamFlag key={t} shortName={t} size="md" />
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <span className="rounded bg-black/50 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-white backdrop-blur-sm">
              {article.tagLabel}
            </span>
            <div className="flex items-center gap-1">
              {article.teams.map(
                (t) => t && <TeamFlag key={t} shortName={t} size={variant === "hero" ? "md" : "sm"} />
              )}
            </div>
          </div>
        )}

        {variant !== "thumb" && (
          <div>
            <div
              className="mb-1.5 h-1 w-10 rounded-full"
              style={{ backgroundColor: article.accent }}
            />
            <div className={`font-serif font-extrabold leading-tight text-white ${variant === "hero" ? "text-xl sm:text-2xl max-w-md" : "text-sm line-clamp-2"}`}>
              {article.title}
            </div>
            {variant === "hero" && (
              <p className="mt-2 max-w-md text-xs leading-relaxed text-white/80">
                {article.summary}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function NewsView() {
  const [category, setCategory] = useState<NewsCategory>("All");
  const [heroIdx, setHeroIdx] = useState(0);
  const [reader, setReader] = useState<NewsArticle | null>(null);

  const filtered = useMemo(() => {
    if (category === "All") return NEWS_ARTICLES;
    if (category === "Latest") return NEWS_ARTICLES.slice(0, 5);
    return NEWS_ARTICLES.filter((a) => a.category === category);
  }, [category]);

  const heroPool = useMemo(() => {
    const heroes = filtered.filter((a) => a.hero);
    return heroes.length > 0 ? heroes : filtered;
  }, [filtered]);

  const currentHero = heroPool[heroIdx % Math.max(1, heroPool.length)] || NEWS_ARTICLES[0];
  const sideList = filtered.filter((a) => a.id !== currentHero.id).slice(0, 2);
  const restGrid = filtered.filter(
    (a) => a.id !== currentHero.id && !sideList.some((s) => s.id === a.id)
  );

  return (
    <section aria-label="Cricket news and editorial stories" className="space-y-6">
      {/* Horizontal Category Sub-nav (Exact CREX Image 5) */}
      <div className="flex items-center gap-5 overflow-x-auto border-b border-white/[0.08] pb-3">
        {NEWS_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setCategory(cat);
              setHeroIdx(0);
            }}
            className={`shrink-0 text-xs font-semibold transition ${
              category === cat ? "text-[#00A260]" : "text-slate-300 hover:text-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Top Stories Split Hero Section */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Editorial Column */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h1 className="font-serif text-3xl font-extrabold text-white">Top Stories</h1>
              <span className="rounded bg-[#18202A] px-2 py-0.5 text-[10px] font-semibold text-slate-400 ring-1 ring-white/10">
                Editorial Demo Feed
              </span>
            </div>
            <div className="mt-2 h-[3px] w-44 rounded-full bg-[#FF3B30]" />

            {/* Featured headline */}
            <button
              type="button"
              onClick={() => setReader(currentHero)}
              className="group mt-5 block w-full text-left focus:outline-none"
            >
              <span className="inline-block rounded bg-[#0057FF] px-2.5 py-1 text-[10px] font-bold text-white">
                {currentHero.category}
              </span>
              <h2 className="mt-3 font-serif text-2xl font-bold leading-snug text-white group-hover:text-[#00A260]">
                {currentHero.title}
              </h2>
              <div className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                {currentHero.author} · {currentHero.timeAgo}
              </div>
            </button>

            {/* Secondary stories below divider */}
            <div className="mt-5 divide-y divide-white/10 border-t border-white/10">
              {sideList.map((story) => (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => setReader(story)}
                  className="group flex w-full items-start gap-3.5 py-4 text-left transition hover:bg-white/[0.02]"
                >
                  <EditorialArtwork article={story} variant="thumb" />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold leading-snug text-white group-hover:text-[#00A260]">
                      {story.title}
                    </h3>
                    <div className="mt-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      {story.author} · {story.timeAgo}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Hero Carousel Card */}
        <div className="relative lg:col-span-7">
          <button
            type="button"
            onClick={() => setReader(currentHero)}
            className="block w-full text-left focus:outline-none"
          >
            <EditorialArtwork article={currentHero} variant="hero" />
          </button>

          {heroPool.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setHeroIdx((i) => (i - 1 + heroPool.length) % heroPool.length)}
                aria-label="Previous featured story"
                className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-900 shadow-lg transition hover:scale-105"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setHeroIdx((i) => (i + 1) % heroPool.length)}
                aria-label="Next featured story"
                className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-900 shadow-lg transition hover:scale-105"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* More Stories Grid */}
      {restGrid.length > 0 && (
        <div className="space-y-3 border-t border-white/[0.08] pt-6">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-300">
            More From Krikbuzz Editorial
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {restGrid.map((story) => (
              <button
                key={story.id}
                type="button"
                onClick={() => setReader(story)}
                className="crex-card group overflow-hidden rounded-2xl p-3 text-left transition hover:border-[#00A260]/60"
              >
                <EditorialArtwork article={story} variant="card" />
                <div className="mt-3 px-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#3378FF]">
                    {story.category}
                  </span>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-300">{story.summary}</p>
                  <div className="mt-2 flex items-center justify-between text-[10px] font-semibold uppercase text-slate-400">
                    <span>
                      {story.author} · {story.timeAgo}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {story.readTime}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Full Article Reader Modal */}
      {reader && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={reader.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setReader(null)}
        >
          <div
            className="crex-card max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-2xl p-5 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <span className="rounded bg-[#0057FF] px-2.5 py-1 text-[10px] font-bold text-white">
                {reader.category}
              </span>
              <button
                type="button"
                onClick={() => setReader(null)}
                aria-label="Close article"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h2 className="mt-3 font-serif text-2xl font-extrabold leading-snug text-white">
              {reader.title}
            </h2>
            <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
              <span className="font-bold text-slate-200">{reader.author}</span>
              <span>·</span>
              <span>{reader.timeAgo}</span>
              <span>·</span>
              <span>{reader.readTime}</span>
            </div>

            <div className="mt-4">
              <EditorialArtwork article={reader} variant="card" />
            </div>

            <div className="mt-5 space-y-3 text-sm leading-relaxed text-slate-200">
              {reader.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
