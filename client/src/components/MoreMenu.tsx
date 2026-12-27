import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, History, Monitor, Moon, Sun, Table2 } from "lucide-react";
import type { ThemeMode } from "../hooks/useTheme";

interface Props {
  activeKey: string;
  themeMode: ThemeMode;
  onChangeTheme: (next: ThemeMode) => void;
  onOpenTables: () => void;
  onOpenResults: () => void;
}

export function MoreMenu({
  activeKey,
  themeMode,
  onChangeTheme,
  onOpenTables,
  onOpenResults
}: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isMoreActive = activeKey === "tables" || activeKey === "results";

  const themes: Array<{ key: ThemeMode; label: string; Icon: typeof Moon }> = [
    { key: "dark", label: "Dark", Icon: Moon },
    { key: "light", label: "Light", Icon: Sun },
    { key: "system", label: "System", Icon: Monitor }
  ];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`relative inline-flex items-center gap-1 py-4 text-sm font-semibold transition focus:outline-none ${
          isMoreActive || open ? "text-white" : "text-slate-400 hover:text-slate-100"
        }`}
      >
        More
        <ChevronDown className={`h-3.5 w-3.5 transition ${open ? "rotate-180" : ""}`} />
        {isMoreActive && (
          <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#0057FF]" />
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="More navigation"
          className="theme-popover absolute right-0 top-[calc(100%-2px)] z-50 w-56 rounded-xl border border-white/10 bg-[#18202A] p-1.5 shadow-2xl shadow-black/70 backdrop-blur-xl"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onOpenTables();
              setOpen(false);
            }}
            className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold transition ${
              activeKey === "tables"
                ? "bg-[#0057FF]/15 text-[#3378FF]"
                : "text-slate-200 hover:bg-white/5"
            }`}
          >
            <Table2 className="h-4 w-4 shrink-0 text-[#0057FF]" />
            <span>
              <span className="block font-bold">Points Tables</span>
              <span className="block text-[10px] font-normal text-slate-400">
                WTC, IPL, BBL, SA20 &amp; WPL
              </span>
            </span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onOpenResults();
              setOpen(false);
            }}
            className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold transition ${
              activeKey === "results"
                ? "bg-[#0057FF]/15 text-[#3378FF]"
                : "text-slate-200 hover:bg-white/5"
            }`}
          >
            <History className="h-4 w-4 shrink-0 text-[#00A260]" />
            <span>
              <span className="block font-bold">Results Archive</span>
              <span className="block text-[10px] font-normal text-slate-400">
                Recorded match history
              </span>
            </span>
          </button>

          <div className="my-1.5 border-t border-white/[0.08]" />

          <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Theme
          </div>
          <div className="grid grid-cols-3 gap-1 px-1 pb-1">
            {themes.map(({ key, label, Icon }) => {
              const active = themeMode === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => onChangeTheme(key)}
                  className={`flex flex-col items-center gap-1 rounded-lg py-1.5 text-[10px] font-bold transition ${
                    active
                      ? "bg-[#0057FF]/20 text-[#3378FF] ring-1 ring-[#0057FF]/40"
                      : "text-slate-300 hover:bg-white/5"
                  }`}
                >
                  <span className="flex items-center gap-0.5">
                    <Icon className="h-3.5 w-3.5" />
                    {active && <Check className="h-2.5 w-2.5" />}
                  </span>
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
