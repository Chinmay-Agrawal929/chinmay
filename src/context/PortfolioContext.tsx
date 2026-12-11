"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { DEFAULT_PORTFOLIO_CONFIG, PortfolioConfig } from "@/data/portfolio";
import type { StoryTrackId } from "@/data/storyScript";
import { getThemeById, PortfolioTheme, PortfolioThemeId } from "@/data/themes";
import {
  StoryVoiceEngineState,
  SynchronizedSubtitleBar,
  useStoryVoiceEngine,
} from "@/components/StoryVoiceController";
import { AIChatPanel } from "@/components/AIChatPanel";
import { CinematicHudFrame } from "@/components/CinematicHudFrame";
import { FuturisticCursor } from "@/components/FuturisticCursor";
import { PortfolioStudioDrawer } from "@/components/PortfolioStudioDrawer";
import { AppHeader } from "@/components/AppHeader";
import { TransitionCurtainFX } from "@/components/TransitionFX";

const STORAGE_KEY = "chinmay_portfolio_config_v3";
const THEME_STORAGE_KEY = "chinmay_portfolio_theme_v1";
const emptySubscribe = () => () => {};

function subscribeResize(cb: () => void) {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
}

function getClientIsMobile(): boolean {
  return window.innerWidth < 768;
}

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getClientReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getServerFalse(): boolean {
  return false;
}
const storageListeners = new Set<() => void>();
function subscribeLocalStore(cb: () => void) {
  storageListeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === THEME_STORAGE_KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    storageListeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function notifyLocalStore() {
  storageListeners.forEach((cb) => cb());
}

let cachedPortfolioRaw: string | null = null;
let cachedPortfolioObj: PortfolioConfig = DEFAULT_PORTFOLIO_CONFIG;

function getClientPortfolio(): PortfolioConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedPortfolioRaw) return cachedPortfolioObj;
    cachedPortfolioRaw = raw;
    if (raw) {
      const parsed = JSON.parse(raw) as PortfolioConfig;
      if (parsed && parsed.identity && Array.isArray(parsed.skills)) {
        cachedPortfolioObj = parsed;
        return cachedPortfolioObj;
      }
    }
  } catch {
    // Ignore invalid local storage
  }
  cachedPortfolioObj = DEFAULT_PORTFOLIO_CONFIG;
  return cachedPortfolioObj;
}

function getServerPortfolio(): PortfolioConfig {
  return DEFAULT_PORTFOLIO_CONFIG;
}

function getClientTheme(): PortfolioThemeId {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY) as PortfolioThemeId | null;
    if (
      saved === "electric" ||
      saved === "obsidian-gold" ||
      saved === "cyber-crimson" ||
      saved === "emerald-matrix"
    ) {
      return saved;
    }
  } catch {
    // Ignore
  }
  return "electric";
}

function getServerTheme(): PortfolioThemeId {
  return "electric";
}

function resolveTrackForPath(pathname: string): StoryTrackId {
  if (pathname === "/face") return "intro";
  if (pathname === "/space") return "constellation";
  if (pathname === "/about") return "about";
  if (pathname === "/skills") return "skills";
  if (pathname === "/projects") return "projects";
  if (pathname === "/experience") return "experience";
  if (pathname === "/education") return "education";
  if (pathname === "/contact") return "contact";
  return "intro";
}

interface PortfolioContextValue {
  mounted: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
  portfolio: PortfolioConfig;
  updatePortfolio: (next: PortfolioConfig) => void;
  resetPortfolio: () => void;
  themeId: PortfolioThemeId;
  theme: PortfolioTheme;
  updateTheme: (id: PortfolioThemeId) => void;
  voiceEngine: StoryVoiceEngineState;
  setActiveTrackOverride: (track: StoryTrackId | null) => void;
  chatOpen: boolean;
  setChatOpen: React.Dispatch<React.SetStateAction<boolean>>;
  studioOpen: boolean;
  setStudioOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function usePortfolioContext(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolioContext must be used inside PortfolioProvider");
  }
  return ctx;
}

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isMobile = useSyncExternalStore(
    subscribeResize,
    getClientIsMobile,
    getServerFalse
  );
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getClientReducedMotion,
    getServerFalse
  );
  const portfolio = useSyncExternalStore(
    subscribeLocalStore,
    getClientPortfolio,
    getServerPortfolio
  );
  const themeId = useSyncExternalStore(
    subscribeLocalStore,
    getClientTheme,
    getServerTheme
  );
  const [chatOpen, setChatOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [activeTrackOverride, setActiveTrackOverride] = useState<StoryTrackId | null>(
    null
  );

  const theme = useMemo(() => getThemeById(themeId), [themeId]);
  const trackId = activeTrackOverride ?? resolveTrackForPath(pathname);
  const voiceEngine = useStoryVoiceEngine(trackId, portfolio);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (studioOpen) setStudioOpen(false);
        else if (chatOpen) setChatOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [chatOpen, studioOpen]);

  const updatePortfolio = useCallback((next: PortfolioConfig) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      notifyLocalStore();
    } catch {
      // Ignore storage quota
    }
  }, []);

  const resetPortfolio = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      notifyLocalStore();
    } catch {
      // Ignore
    }
  }, []);

  const updateTheme = useCallback((nextId: PortfolioThemeId) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextId);
      notifyLocalStore();
    } catch {
      // Ignore
    }
  }, []);

  const value = useMemo<PortfolioContextValue>(
    () => ({
      mounted,
      isMobile,
      reducedMotion,
      portfolio,
      updatePortfolio,
      resetPortfolio,
      themeId,
      theme,
      updateTheme,
      voiceEngine,
      setActiveTrackOverride,
      chatOpen,
      setChatOpen,
      studioOpen,
      setStudioOpen,
    }),
    [
      mounted,
      isMobile,
      reducedMotion,
      portfolio,
      updatePortfolio,
      resetPortfolio,
      themeId,
      theme,
      updateTheme,
      voiceEngine,
      chatOpen,
      studioOpen,
    ]
  );

  return (
    <PortfolioContext.Provider value={value}>
      <div
        style={
          {
            "--theme-primary": theme.primary,
            "--theme-accent": theme.accent,
            "--theme-glow": theme.glowRgba,
          } as React.CSSProperties
        }
        className="relative min-h-screen bg-[#050505] text-white selection:bg-white/20 selection:text-white"
      >
        <AppHeader />
        <CinematicHudFrame theme={theme} hideCoords={isMobile} />
        <FuturisticCursor theme={theme} disabled={isMobile || reducedMotion} />
        <TransitionCurtainFX triggerKey={`${pathname}-${themeId}`} theme={theme} />
        <motion.div
          key={pathname}
          initial={{ opacity: 0, scale: 0.988, filter: "blur(6px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
        {pathname !== "/" && (
          <SynchronizedSubtitleBar text={voiceEngine.activeSubtitle} />
        )}
        <AIChatPanel
          open={chatOpen}
          onClose={() => setChatOpen(false)}
          portfolio={portfolio}
          onSpeakReply={voiceEngine.speakCustomText}
        />
        <PortfolioStudioDrawer
          open={studioOpen}
          portfolio={portfolio}
          onUpdate={updatePortfolio}
          onReset={resetPortfolio}
          onClose={() => setStudioOpen(false)}
        />
      </div>
    </PortfolioContext.Provider>
  );
}
