"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageSquare, SlidersHorizontal } from "lucide-react";
import { usePortfolioContext } from "@/context/PortfolioContext";
import { ChinmayLogo } from "./ChinmayLogo";
import { StoryVoiceHud } from "./StoryVoiceController";
import { ThemeSwitcher } from "./ThemeSwitcher";

const PRIMARY_PAGES = [
  { href: "/", label: "01 Story" },
  { href: "/face", label: "02 Face" },
  { href: "/space", label: "03 Space" },
];

const SECTION_LINKS = [
  { href: "/about", label: "About" },
  { href: "/skills", label: "Skills" },
  { href: "/projects", label: "Projects" },
  { href: "/experience", label: "Experience" },
  { href: "/education", label: "Education" },
  { href: "/contact", label: "Contact" },
];

export function AppHeader() {
  const pathname = usePathname();
  const {
    theme,
    themeId,
    updateTheme,
    voiceEngine,
    chatOpen,
    setChatOpen,
    setStudioOpen,
  } = usePortfolioContext();

  // Root route renders Kerago's exact custom minimal header & input bar
  if (pathname === "/") {
    return null;
  }

  return (
    <>
      {/* Persistent Minimal Top Navigation */}
      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between px-4 py-4 sm:px-8 sm:py-5">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            aria-label="Chinmay Agrawal Home"
            className="transition-opacity hover:opacity-90"
          >
            <ChinmayLogo theme={theme} size="sm" compact />
          </Link>

          {/* Primary 3-Act Page Switcher */}
          <nav
            aria-label="Primary journey pages"
            className="hidden items-center gap-1 border border-white/10 bg-[#050505]/75 px-2 py-1 backdrop-blur-md md:flex"
          >
            {PRIMARY_PAGES.map((page) => {
              const active = pathname === page.href;
              return (
                <Link
                  key={page.href}
                  href={page.href}
                  className="px-2.5 py-1 font-mono text-[10px] tracking-[0.2em] uppercase transition-colors hover:text-white"
                  style={{
                    color: active ? theme.accent : "rgba(255,255,255,0.45)",
                    backgroundColor: active ? "rgba(255,255,255,0.06)" : "transparent",
                  }}
                >
                  {page.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <ThemeSwitcher themeId={themeId} onChange={updateTheme} />

          <button
            type="button"
            onClick={() => setChatOpen((v) => !v)}
            className="inline-flex items-center gap-2 border px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] uppercase backdrop-blur-md transition-colors hover:text-white"
            style={{
              borderColor: chatOpen ? theme.primary : "rgba(255,255,255,0.15)",
              backgroundColor: chatOpen ? "rgba(255,255,255,0.08)" : "rgba(5,5,5,0.75)",
              color: chatOpen ? "#FFFFFF" : theme.accent,
            }}
          >
            <MessageSquare className="h-3 w-3" style={{ color: theme.primary }} />
            <span className="hidden sm:inline">Ask CORTEX</span>
            <span className="sm:hidden">AI</span>
          </button>

          <StoryVoiceHud engine={voiceEngine} />

          <button
            type="button"
            onClick={() => setStudioOpen(true)}
            aria-label="Customize verified portfolio data"
            className="inline-flex items-center border border-white/15 bg-[#050505]/75 p-2 text-white/60 backdrop-blur-md transition-colors hover:border-white/40 hover:text-white"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Discreet Bottom Page Directory */}
      <nav
        aria-label="Portfolio pages"
        className="fixed bottom-4 left-1/2 z-30 flex max-w-[95vw] -translate-x-1/2 items-center gap-1 overflow-x-auto border border-white/12 bg-[#050505]/82 px-2.5 py-1.5 backdrop-blur-xl sm:bottom-5 sm:gap-1.5 sm:px-3"
      >
        {PRIMARY_PAGES.map((p) => {
          const active = pathname === p.href;
          return (
            <Link
              key={p.href}
              href={p.href}
              className="whitespace-nowrap px-2 py-1 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors hover:text-white md:hidden"
              style={{ color: active ? theme.accent : "rgba(255,255,255,0.45)" }}
            >
              {p.label}
            </Link>
          );
        })}
        <span className="h-2.5 w-px bg-white/15 md:hidden" aria-hidden="true" />
        {SECTION_LINKS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap px-2 py-1 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors hover:text-white"
              style={{
                color: active ? theme.accent : "rgba(255,255,255,0.45)",
              }}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
