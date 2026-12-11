"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Cpu,
  Lock,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  CONSTELLATION_NODES,
  ConstellationNodeId,
} from "@/data/portfolio";
import { usePortfolioContext } from "@/context/PortfolioContext";
import { BootLoader } from "@/components/BootLoader";
import { ChinmayLogo } from "@/components/ChinmayLogo";
import {
  PlaygroundShowcase,
  type PlaygroundViewMode,
} from "@/components/PlaygroundShowcase";
import type { PlaygroundTargetAction } from "@/components/PlaygroundStationsData";
import { KeragoDetailPanel } from "@/components/KeragoDetailPanel";
import { KeragoInputBar } from "@/components/KeragoInputBar";
import { KeragoNeuronLabels } from "@/components/KeragoNeuronLabels";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import {
  KineticHeading,
  resolveTransitionVariant,
  TransitionCurtainFX,
} from "@/components/TransitionFX";
import type { KeragoAct } from "@/components/three/KeragoCanvas";

const KeragoCanvas = dynamic(
  () =>
    import("@/components/three/KeragoCanvas").then((m) => ({
      default: m.KeragoCanvas,
    })),
  { ssr: false }
);

const INTRO_SUBTITLES: Record<KeragoAct, string[]> = {
  playground: [],
  prelude: [],
  landing: [],
  face: [
    "Before you ask me anything...",
    "I'm Chinmay Agrawal — a Java Developer building intelligent solutions through code.",
  ],
  brain: [
    "This is my mind.",
    "Every problem I couldn't let go of — logic, architecture, and systems in motion.",
  ],
  constellation: ["And this... is you."],
};

export default function KeragoHomePage() {
  const {
    mounted,
    isMobile,
    reducedMotion,
    portfolio,
    theme,
    themeId,
    updateTheme,
    voiceEngine,
    setChatOpen,
    setStudioOpen,
    setActiveTrackOverride,
  } = usePortfolioContext();

  const [booted, setBooted] = useState(false);
  const [act, setAct] = useState<KeragoAct>("playground");
  const [playgroundViewMode, setPlaygroundViewMode] =
    useState<PlaygroundViewMode>("stage");
  const [hoveredStationId, setHoveredStationId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [preludePct, setPreludePct] = useState(0);
  const [activeNode, setActiveNode] = useState<ConstellationNodeId | null>(null);
  const [hoveredNode, setHoveredNode] = useState<ConstellationNodeId | "you" | null>(
    null
  );
  const [selectedProjectIndex, setSelectedProjectIndex] = useState(0);
  const [visitedNodes, setVisitedNodes] = useState<Set<ConstellationNodeId>>(
    () => new Set()
  );
  const [introCueIndex, setCueIndex] = useState(0);
  const [showAndYouCue, setShowAndYouCue] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const preludeProgressRef = useRef(0);
  const preludeVelRef = useRef(0);
  const preludeTouchYRef = useRef<number | null>(null);
  const tourIntervalRef = useRef<number | null>(null);

  const introCue = showAndYouCue
    ? INTRO_SUBTITLES.constellation[0]
    : act === "face" || act === "brain"
    ? INTRO_SUBTITLES[act][introCueIndex] ?? ""
    : "";

  // Sync voice engine track with current act/node
  useEffect(() => {
    if (act === "playground" || act === "prelude" || act === "landing") {
      setActiveTrackOverride(null);
    } else if (act === "face") setActiveTrackOverride("intro");
    else if (act === "brain") setActiveTrackOverride("brain");
    else setActiveTrackOverride(activeNode ?? "constellation");
    return () => setActiveTrackOverride(null);
  }, [act, activeNode, setActiveTrackOverride]);

  // Scroll-driven 3D Modeling Prelude actuation -> launches Main Page at 100%
  useEffect(() => {
    if (act !== "prelude") return;

    const advancePrelude = (delta: number) => {
      const next = Math.max(0, Math.min(1, preludeProgressRef.current + delta));
      preludeProgressRef.current = next;
      preludeVelRef.current = Math.max(-4, Math.min(4, delta * 35));
      setPreludePct(Math.round(next * 100));
      if (next >= 0.995) {
        setAct("landing");
      }
    };

    const onWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("button, a, aside, input")) return;
      e.preventDefault();
      advancePrelude(e.deltaY * 0.00095);
    };

    const onTouchStart = (e: TouchEvent) => {
      preludeTouchYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (preludeTouchYRef.current === null) return;
      const y = e.touches[0]?.clientY ?? preludeTouchYRef.current;
      const dy = preludeTouchYRef.current - y;
      preludeTouchYRef.current = y;
      advancePrelude(dy * 0.0028);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [act]);

  // Choreographed timed progression when visitor enters the intro (Face -> Brain -> Constellation)
  useEffect(() => {
    if (act === "face") {
      const t1 = window.setTimeout(() => setCueIndex(1), 3400);
      const t2 = window.setTimeout(() => {
        setCueIndex(0);
        setAct("brain");
      }, 9500);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    if (act === "brain") {
      const t1 = window.setTimeout(() => setCueIndex(1), 2800);
      const t2 = window.setTimeout(() => {
        setCueIndex(0);
        setShowAndYouCue(true);
        setAct("constellation");
      }, 7600);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    if (act === "constellation" && showAndYouCue) {
      const t = window.setTimeout(() => {
        setShowAndYouCue(false);
      }, 3200);
      return () => window.clearTimeout(t);
    }

    return undefined;
  }, [act, showAndYouCue]);

  // Remove custom wheel/touch lock so OrbitControls handles full 360-degree rotation and zoom natively!

  // Escape key pulls back from focused node
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeNode) {
        setActiveNode(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeNode]);

  const selectNode = useCallback((id: ConstellationNodeId) => {
    setActiveNode(id);
    setVisitedNodes((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const enterMainExperience = useCallback(() => {
    preludeProgressRef.current = 1;
    setPreludePct(100);
    setAct("landing");
  }, []);

  const activateAndLaunchMain = useCallback(() => {
    preludeProgressRef.current = 1;
    preludeVelRef.current = 3.5;
    setPreludePct(100);
    window.setTimeout(() => {
      setAct("landing");
    }, 650);
  }, []);

  const beginWithSound = useCallback(() => {
    voiceEngine.enableAndPlayTrack("intro");
    setCueIndex(0);
    setShowAndYouCue(false);
    setAct("face");
  }, [voiceEngine]);

  const beginSilently = useCallback(() => {
    setCueIndex(0);
    setShowAndYouCue(false);
    setAct("face");
  }, []);

  const skipIntro = useCallback(() => {
    setCueIndex(0);
    setShowAndYouCue(false);
    setAct("constellation");
  }, []);

  const startGuidedTour = useCallback(() => {
    if (tourIntervalRef.current) window.clearInterval(tourIntervalRef.current);
    const order: ConstellationNodeId[] = [
      "about",
      "skills",
      "projects",
      "experience",
      "education",
      "contact",
    ];
    let idx = 0;
    selectNode(order[0]);
    tourIntervalRef.current = window.setInterval(() => {
      idx += 1;
      if (idx >= order.length) {
        if (tourIntervalRef.current) window.clearInterval(tourIntervalRef.current);
        tourIntervalRef.current = null;
        return;
      }
      selectNode(order[idx]);
    }, 6500);
  }, [selectNode]);

  useEffect(() => {
    return () => {
      if (tourIntervalRef.current) window.clearInterval(tourIntervalRef.current);
    };
  }, []);

  const handlePlaygroundAction = useCallback(
    (action: PlaygroundTargetAction) => {
      setHoveredStationId(null);
      if (action === "prelude") {
        preludeProgressRef.current = 0;
        setPreludePct(0);
        setAct("prelude");
      } else if (action === "landing") {
        setAct("landing");
      } else if (action === "face") {
        setCueIndex(0);
        setShowAndYouCue(false);
        setAct("face");
      } else if (action === "brain") {
        setCueIndex(0);
        setShowAndYouCue(false);
        setAct("brain");
      } else if (action === "constellation") {
        setShowAndYouCue(false);
        setActiveNode(null);
        setAct("constellation");
      } else if (
        action === "about" ||
        action === "skills" ||
        action === "projects" ||
        action === "experience" ||
        action === "education" ||
        action === "contact"
      ) {
        setShowAndYouCue(false);
        setAct("constellation");
        selectNode(action);
      } else if (action === "chat") {
        setShowAndYouCue(false);
        setActiveNode(null);
        setAct("constellation");
        setChatOpen(true);
      }
    },
    [selectNode, setChatOpen]
  );

  const isConstellation = act === "constellation";

  return (
    <main
      className={`relative w-full bg-[#000000] text-white ${
        act === "playground" && playgroundViewMode !== "stage"
          ? "min-h-screen overflow-y-auto overflow-x-hidden"
          : "h-screen overflow-hidden"
      }`}
    >
      {/* Initial Boot Loading Sequence -> transitions immediately to Screenagers Playground */}
      <AnimatePresence>
        {!booted && (
          <BootLoader theme={theme} onComplete={() => setBooted(true)} />
        )}
      </AnimatePresence>

      {/* Unified Kerago 3D Canvas (3D Playground Room -> 3D Reactor Prelude -> Orb -> Face -> Brain -> 360 Constellation) */}
      {mounted && (
        <KeragoCanvas
          act={act}
          playgroundStageActive={booted && playgroundViewMode === "stage"}
          hoveredStationId={hoveredStationId}
          onHoverStation={setHoveredStationId}
          onSelectPlaygroundAction={handlePlaygroundAction}
          preludeProgressRef={preludeProgressRef}
          preludeVelRef={preludeVelRef}
          theme={theme}
          resetSignal={resetSignal}
          activeNode={activeNode}
          hoveredNode={hoveredNode}
          onHoverNode={setHoveredNode}
          onSelectNode={selectNode}
          portfolio={portfolio}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          onReady={() => setReady(true)}
        />
      )}

      {isConstellation && (
        <KeragoNeuronLabels
          theme={theme}
          activeNode={activeNode}
          hoveredNode={hoveredNode}
        />
      )}

      {/* Multi-Mode Transition Curtain (Boot -> Playground Stage/Grid/List -> Prelude -> Orb -> Face -> Brain -> Constellation -> Nodes) */}
      {booted && (
        <TransitionCurtainFX
          triggerKey={`act-${act}-${playgroundViewMode}-${activeNode ?? "overview"}`}
          theme={theme}
          variant={
            act === "playground"
              ? playgroundViewMode === "stage"
                ? "neural-warp"
                : playgroundViewMode === "grid"
                ? "cyber-shutter"
                : "hologram-glitch"
              : act === "prelude"
              ? "shockwave-pulse"
              : act === "landing"
              ? "vortex-portal"
              : resolveTransitionVariant(activeNode ? activeNode : act)
          }
        />
      )}

      {/* Subtle top/bottom black vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 bg-[radial-gradient(circle_at_center,transparent_54%,rgba(0,0,0,0.72)_100%)]"
      />

      {/* TOP BAR (Screenshots 6, 7, 9, 10, 12) */}
      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent px-5 py-4 sm:px-8 sm:py-5">
        {/* Top-left wordmark + Playground + Explore + Pull back */}
        <div className="flex flex-col items-start gap-2">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setActiveNode(null);
                preludeProgressRef.current = 0;
                setPreludePct(0);
                setAct("playground");
              }}
              aria-label="Return to Chinmay Playground Home"
              className="transition-opacity hover:opacity-90"
            >
              <ChinmayLogo theme={theme} size="sm" compact />
            </button>
            {act !== "playground" && (
              <button
                type="button"
                onClick={() => {
                  setActiveNode(null);
                  setAct("playground");
                }}
                className="font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase transition-colors hover:text-white"
              >
                Playground
              </button>
            )}
            {isConstellation && (
              <Link
                href="/space"
                className="text-[11px] text-white/45 transition-colors hover:text-white"
              >
                Explore
              </Link>
            )}
          </div>

          {isConstellation && activeNode && (
            <button
              type="button"
              onClick={() => {
                if (tourIntervalRef.current) {
                  window.clearInterval(tourIntervalRef.current);
                  tourIntervalRef.current = null;
                }
                setActiveNode(null);
              }}
              className="inline-flex items-center gap-1.5 text-[11px] text-white/55 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3 w-3" />
              <span>Pull back</span>
            </button>
          )}
        </div>

        {/* Top-center: Story / Node Progress Dots (Screenshots 6, 10, 12) */}
        {isConstellation && (
          <div className="hidden items-center gap-2.5 md:flex">
            <div className="flex items-center gap-1.5">
              {CONSTELLATION_NODES.map((node) => {
                const visited = visitedNodes.has(node.id);
                const current = activeNode === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => selectNode(node.id)}
                    title={node.label}
                    aria-label={`Jump to ${node.label}`}
                    className="h-2.5 w-2.5 rounded-full border transition-all"
                    style={{
                      borderColor: current
                        ? theme.primary
                        : visited
                        ? theme.accent
                        : "rgba(255,255,255,0.28)",
                      backgroundColor: current
                        ? theme.primary
                        : visited
                        ? theme.accent
                        : "transparent",
                    }}
                  />
                );
              })}
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] text-white/45">
              <Lock className="h-2.5 w-2.5" />
              <span>
                {visitedNodes.size} of {CONSTELLATION_NODES.length} explored
              </span>
            </span>
          </div>
        )}

        {/* Top-right: Intro replay, Theme switcher, Customize, Audio toggle */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {isConstellation && (
            <button
              type="button"
              onClick={() => {
                setActiveNode(null);
                setCueIndex(0);
                setShowAndYouCue(false);
                setAct("face");
              }}
              className="text-[11px] text-white/50 transition-colors hover:text-white"
            >
              Intro
            </button>
          )}

          <ThemeSwitcher themeId={themeId} onChange={updateTheme} />

          <button
            type="button"
            onClick={() => setStudioOpen(true)}
            aria-label="Edit verified portfolio data"
            className="p-1.5 text-white/50 transition-colors hover:text-white"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={voiceEngine.toggleMute}
            aria-label={voiceEngine.isMuted ? "Enable sound" : "Mute sound"}
            className="p-1.5 text-white/55 transition-colors hover:text-white"
          >
            {voiceEngine.isMuted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" style={{ color: theme.primary }} />
            )}
          </button>
        </div>
      </header>

      {/* ACT -01: SCREENAGERS-STYLE 3D PLAYGROUND STAGE & BENTO/LIST ITEMS RIGHT AFTER BOOT */}
      <AnimatePresence>
        {booted && act === "playground" && (
          <PlaygroundShowcase
            viewMode={playgroundViewMode}
            onChangeViewMode={setPlaygroundViewMode}
            hoveredStationId={hoveredStationId}
            onHoverStation={setHoveredStationId}
            theme={theme}
            portfolio={portfolio}
            onLaunchAction={handlePlaygroundAction}
          />
        )}
      </AnimatePresence>

      {/* ACT 00: SCREENAGERS-STYLE 3D SHADER & MODELING PLAYGROUND BEFORE MAIN PAGE */}
      <AnimatePresence>
        {act === "prelude" && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed inset-x-0 bottom-7 z-20 flex flex-col items-center px-6 text-center sm:bottom-9"
          >
            <div
              className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.32em] uppercase"
              style={{ color: theme.primary }}
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>
                {preludePct < 35
                  ? "00 / 3D PLAYGROUND · MOVE CURSOR & SCROLL TO DEFORM"
                  : preludePct < 75
                  ? "01 / ARCHITECTURAL MORPH · TOWER DEPLOYING"
                  : "02 / PORTAL OPEN · LAUNCHING MAIN PORTFOLIO"}
              </span>
            </div>

            <KineticHeading
              text="CHINMAY // 3D PLAYGROUND"
              className="mt-2 text-2xl font-light tracking-[0.18em] text-white uppercase sm:text-4xl"
              delay={0.1}
            />

            <p className="mt-2 max-w-md text-xs text-white/55 sm:text-sm">
              Real-time GLSL liquid-chrome sculpture &amp; physics satellites — sweep your cursor and scroll to sculpt, then launch the main experience.
            </p>

            {/* Live Playground Scroll Floor & Morph Gauge */}
            <div className="mt-4 flex w-full max-w-xs items-center gap-3">
              <span className="font-mono text-[10px] text-white/45">0%</span>
              <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/12">
                <div
                  className="h-full transition-all duration-100"
                  style={{
                    width: `${preludePct}%`,
                    backgroundColor: theme.primary,
                    boxShadow: `0 0 12px ${theme.primary}`,
                  }}
                />
              </div>
              <span
                className="font-mono text-[10px]"
                style={{ color: theme.accent }}
              >
                {preludePct}%
              </span>
            </div>

            <div className="pointer-events-auto mt-5 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={activateAndLaunchMain}
                className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/[0.06] px-5 py-2.5 font-mono text-[10px] tracking-[0.22em] text-white uppercase backdrop-blur-md transition-all hover:border-white hover:bg-white/[0.12]"
              >
                <span>Enter Main Experience</span>
                <ArrowRight className="h-3.5 w-3.5" style={{ color: theme.accent }} />
              </button>

              <button
                type="button"
                onClick={enterMainExperience}
                className="font-mono text-[10px] tracking-[0.2em] text-white/45 uppercase transition-colors hover:text-white"
              >
                Skip →
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* ACT 0: LANDING ("Step inside my mind." — Screenshot 3) */}
      <AnimatePresence>
        {act === "landing" && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 12 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed inset-x-0 bottom-[10vh] z-20 flex flex-col items-center px-6 text-center"
          >
            <div className="text-[11px] tracking-wide text-white/45">
              {portfolio.identity.name} · {portfolio.identity.role}
            </div>
            <KineticHeading
              text="Step inside my mind."
              className="mt-2 text-3xl font-normal tracking-tight text-white sm:text-5xl"
              delay={0.15}
            />
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-white/55 sm:text-sm">
              A short story in voice, just under a minute. Then ask my AI how I can help you.
            </p>

            <div className="pointer-events-auto mt-6 flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={beginWithSound}
                className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.04] px-5 py-2.5 text-xs font-medium text-white backdrop-blur-md transition-all hover:border-white/50 hover:bg-white/[0.09]"
              >
                <Volume2 className="h-3.5 w-3.5 text-white/80" />
                <span>Step inside, sound on</span>
              </button>

              <div className="flex items-center gap-2 text-[11px] text-white/40">
                <button
                  type="button"
                  onClick={beginSilently}
                  className="transition-colors hover:text-white/80"
                >
                  Enter silently
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={skipIntro}
                  className="underline decoration-white/25 underline-offset-2 transition-colors hover:text-white/80"
                >
                  skip to constellation
                </button>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* ACT 1 & 2: SUBTITLES + SKIP INTRO (Screenshots 7, 8, 9, 11) */}
      {(act === "face" || act === "brain" || showAndYouCue) && (
        <>
          <div className="pointer-events-none fixed inset-x-0 bottom-14 z-20 flex justify-center px-6 text-center">
            <AnimatePresence mode="wait">
              {introCue && (
                <motion.p
                  key={introCue}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.45 }}
                  className="max-w-xl text-base font-normal tracking-tight text-white sm:text-2xl"
                >
                  {introCue}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={skipIntro}
            className="fixed right-6 bottom-5 z-20 text-[11px] text-white/45 transition-colors hover:text-white sm:right-8"
          >
            Skip intro
          </button>
        </>
      )}

      {/* ACT 3: CONSTELLATION DETAIL PANEL + BOTTOM AI PILL BAR (Screenshots 1, 6, 10, 12) */}
      {isConstellation && !showAndYouCue && (
        <>
          {/* Discreet 360 orbit + zoom hint when exploring space freely */}
          {!activeNode && (
            <div className="fixed bottom-28 left-6 z-20 hidden items-center gap-3 text-[10px] tracking-wide text-white/40 sm:flex">
              <span>Drag to orbit 360° · Scroll to zoom · Click any neuron</span>
              <button
                type="button"
                onClick={() => setResetSignal((n) => n + 1)}
                className="underline decoration-white/25 underline-offset-2 transition-colors hover:text-white"
              >
                Reset view
              </button>
            </div>
          )}

          <KeragoDetailPanel
            activeNode={activeNode}
            theme={theme}
            portfolio={portfolio}
            selectedProjectIndex={selectedProjectIndex}
            onSelectProjectIndex={setSelectedProjectIndex}
            onSelectNode={selectNode}
            onOpenChat={() => setChatOpen(true)}
            onOpenStudio={() => setStudioOpen(true)}
          />

          <KeragoInputBar
            portfolio={portfolio}
            theme={theme}
            showTourButton={!activeNode}
            onStartTour={startGuidedTour}
            onReplySpeak={voiceEngine.speakCustomText}
          />
        </>
      )}
    </main>
  );
}
