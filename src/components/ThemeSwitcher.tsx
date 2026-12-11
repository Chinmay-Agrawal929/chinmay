"use client";

import { useState } from "react";
import { Palette } from "lucide-react";
import { PORTFOLIO_THEMES, PortfolioThemeId } from "@/data/themes";

export function ThemeSwitcher({
  themeId,
  onChange,
}: {
  themeId: PortfolioThemeId;
  onChange: (id: PortfolioThemeId) => void;
}) {
  const [open, setOpen] = useState(false);
  const current =
    PORTFOLIO_THEMES.find((t) => t.id === themeId) ?? PORTFOLIO_THEMES[0];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Switch portfolio theme"
        className="inline-flex items-center gap-2 border border-white/15 bg-[#050505]/75 px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-white/80 uppercase backdrop-blur-md transition-colors hover:border-white/40 hover:text-white"
      >
        <span
          className="h-2 w-2 rounded-full"
          style={{
            backgroundColor: current.primary,
            boxShadow: `0 0 8px ${current.primary}`,
          }}
        />
        <Palette className="h-3 w-3 opacity-70 sm:hidden" />
        <span className="hidden lg:inline">{current.name}</span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Aesthetic themes"
          className="absolute right-0 mt-2 w-52 border border-white/15 bg-[#050505]/95 p-2 backdrop-blur-2xl"
        >
          <div className="mb-1.5 border-b border-white/10 px-2 pb-1 font-mono text-[9px] tracking-[0.24em] text-white/45 uppercase">
            Neural Themes
          </div>
          <div className="space-y-1">
            {PORTFOLIO_THEMES.map((t) => {
              const active = t.id === themeId;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onChange(t.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between px-2.5 py-2 text-left transition-colors ${
                    active
                      ? "bg-white/10 text-white"
                      : "text-white/65 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <div>
                    <div className="text-[11px] font-medium tracking-wide">
                      {t.name}
                    </div>
                    <div className="font-mono text-[9px] text-white/40">
                      {t.subtitle}
                    </div>
                  </div>
                  <span className="flex items-center gap-1">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: t.primary,
                        boxShadow: active ? `0 0 10px ${t.primary}` : "none",
                      }}
                    />
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: t.accent }}
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
