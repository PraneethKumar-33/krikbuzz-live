import { useEffect, useRef, useState } from "react";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import type { ThemeMode } from "../hooks/useTheme";

interface Props {
  mode: ThemeMode;
  resolved: "dark" | "light";
  onChange: (next: ThemeMode) => void;
}

const OPTIONS: Array<{ key: ThemeMode; label: string; desc: string; Icon: typeof Moon }> = [
  { key: "dark", label: "Dark", desc: "Night stadium mode", Icon: Moon },
  { key: "light", label: "Light", desc: "Daylight match view", Icon: Sun },
  { key: "system", label: "System", desc: "Match device theme", Icon: Monitor }
];

export function ThemeMenu({ mode, resolved, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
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

  const TriggerIcon = mode === "system" ? Monitor : resolved === "light" ? Sun : Moon;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Theme settings"
        title={`Theme: ${mode}`}
        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0F141A] px-2 py-1.5 text-xs font-semibold text-slate-300 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF]"
      >
        <TriggerIcon className="h-4 w-4" />
        <span className="hidden capitalize xl:inline">{mode}</span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Choose theme"
          className="theme-popover absolute right-0 top-[calc(100%+8px)] z-50 w-52 rounded-xl border border-white/10 bg-[#18202A] p-1.5 shadow-2xl shadow-black/60 backdrop-blur-xl"
        >
          <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Appearance
          </div>
          {OPTIONS.map(({ key, label, desc, Icon }) => {
            const active = mode === key;
            return (
              <button
                key={key}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  onChange(key);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition ${
                  active
                    ? "bg-[#0057FF]/15 text-[#3378FF]"
                    : "text-slate-200 hover:bg-white/5"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>
                    <span className="block text-xs font-bold">{label}</span>
                    <span className="block text-[10px] text-slate-400">{desc}</span>
                  </span>
                </span>
                {active && <Check className="h-3.5 w-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
