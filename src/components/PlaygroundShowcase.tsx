"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Brain,
  Cpu,
  Eye,
  LayoutGrid,
  List,
  Orbit,
  Sparkles,
  Terminal,
} from "lucide-react";
import { CONSTELLATION_NODES, type PortfolioConfig } from "@/data/portfolio";
import type { PortfolioTheme } from "@/data/themes";
import {
  PLAYGROUND_STATIONS,
  type PlaygroundFilter,
  type PlaygroundStationDef,
  type PlaygroundTargetAction,
} from "./PlaygroundStationsData";
import { PlaygroundReticles } from "./PlaygroundReticles";
import { KineticHeading } from "./TransitionFX";

export type PlaygroundViewMode = "stage" | "grid" | "list";

function KindIcon({
  kind,
  className,
  style,
}: {
  kind: PlaygroundStationDef["kind"];
  className?: string;
  style?: React.CSSProperties;
}) {
  switch (kind) {
    case "ferrofluid":
      return <Cpu className={className} style={style} />;
    case "gaze":
      return <Eye className={className} style={style} />;
    case "connectome":
      return <Brain className={className} style={style} />;
    case "constellation":
      return <Orbit className={className} style={style} />;
    case "java":
      return <Terminal className={className} style={style} />;
    case "gemini":
      return <Sparkles className={className} style={style} />;
  }
}

function MiniPreviewVisual({
  kind,
  theme,
  pointer,
  hovered,
  portfolio,
}: {
  kind: PlaygroundStationDef["kind"];
  theme: PortfolioTheme;
  pointer: { x: number; y: number };
  hovered: boolean;
  portfolio: PortfolioConfig;
}) {
  const confirmedSkills = portfolio.skills.filter((s) => s.confirmed);

  if (kind === "ferrofluid") {
    return (
      <div className="relative flex h-36 w-full items-center justify-center overflow-hidden border border-white/10 bg-black/50 sm:h-40">
        <div
          className="absolute inset-0 opacity-30 transition-opacity duration-300"
          style={{
            opacity: hovered ? 0.55 : 0.25,
            backgroundImage: `radial-gradient(circle at ${50 + pointer.x * 28}% ${
              50 + pointer.y * 28
            }%, ${theme.primary}55, transparent 62%)`,
          }}
        />
        <svg viewBox="0 0 280 120" className="relative h-full w-full">
          {[0, 1, 2, 3, 4].map((ring) => {
            const rx = 28 + ring * 13 + Math.abs(pointer.x) * (hovered ? 10 : 3);
            const ry = 22 + ring * 9 + Math.abs(pointer.y) * (hovered ? 8 : 2);
            return (
              <ellipse
                key={ring}
                cx={140 + pointer.x * (ring + 1) * 4}
                cy={60 + pointer.y * (ring + 1) * 3}
                rx={rx}
                ry={ry}
                fill="none"
                stroke={ring % 2 === 0 ? theme.primary : theme.accent}
                strokeOpacity={0.55 - ring * 0.08}
                strokeWidth={1}
                transform={`rotate(${ring * 14 + pointer.x * 16} 140 60)`}
              />
            );
          })}
          <circle
            cx={140 + pointer.x * 14}
            cy={60 + pointer.y * 10}
            r={hovered ? 15 : 12}
            fill={theme.primary}
            fillOpacity={0.22}
            stroke="#ffffff"
            strokeOpacity={0.65}
            strokeWidth={1.1}
          />
        </svg>
        <span className="absolute right-2.5 bottom-2 font-mono text-[9px] tracking-[0.2em] text-white/40 uppercase">
          {"DX "}
          {pointer.x.toFixed(2)}
          {" // DY "}
          {pointer.y.toFixed(2)}
        </span>
      </div>
    );
  }

  if (kind === "gaze") {
    const pupilX = pointer.x * 8;
    const pupilY = pointer.y * 5;
    return (
      <div className="relative flex h-36 w-full items-center justify-center overflow-hidden border border-white/10 bg-black/50 sm:h-40">
        <div className="flex items-center gap-6">
          {[0, 1].map((eye) => (
            <div
              key={eye}
              className="relative flex h-12 w-20 items-center justify-center rounded-[50%] border border-white/25 bg-black/80"
              style={{
                boxShadow: hovered ? `0 0 16px ${theme.primary}44` : "none",
              }}
            >
              <div
                className="flex h-6 w-6 items-center justify-center rounded-full border transition-transform duration-75"
                style={{
                  borderColor: theme.accent,
                  backgroundColor: `${theme.primary}33`,
                  transform: `translate(${pupilX}px, ${pupilY}px)`,
                }}
              >
                <div className="h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_8px_#fff]" />
              </div>
            </div>
          ))}
        </div>
        <span className="absolute right-2.5 bottom-2 font-mono text-[9px] tracking-[0.2em] text-white/40 uppercase">
          {"32,000 PTS // GAZE TRACK"}
        </span>
      </div>
    );
  }

  if (kind === "connectome") {
    const nodes = [
      { x: 55, y: 58 },
      { x: 92, y: 34 },
      { x: 138, y: 44 },
      { x: 175, y: 30 },
      { x: 215, y: 56 },
      { x: 110, y: 78 },
      { x: 168, y: 80 },
    ];
    return (
      <div className="relative flex h-28 w-full items-center justify-center overflow-hidden border border-white/10 bg-black/50">
        <svg viewBox="0 0 260 110" className="h-full w-full">
          {nodes.map((a, i) =>
            nodes.slice(i + 1, i + 4).map((b, j) => (
              <line
                key={`${i}-${j}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={theme.primary}
                strokeOpacity={hovered ? 0.58 : 0.25}
                strokeWidth={1}
              />
            ))
          )}
          {nodes.map((n, i) => (
            <circle
              key={i}
              cx={n.x + pointer.x * (i % 2 === 0 ? 4 : -4)}
              cy={n.y + pointer.y * 3}
              r={hovered ? 4.2 : 3}
              fill={i % 2 === 0 ? "#ffffff" : theme.accent}
            />
          ))}
        </svg>
      </div>
    );
  }

  if (kind === "constellation") {
    return (
      <div className="relative flex h-28 w-full items-center justify-center overflow-hidden border border-white/10 bg-black/50">
        <div
          className="relative h-20 w-20 rounded-full border border-dashed border-white/25 transition-transform duration-300"
          style={{
            transform: `rotate(${pointer.x * 35 + (hovered ? 45 : 0)}deg) scale(${
              hovered ? 1.08 : 1
            })`,
          }}
        >
          <span
            className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full"
            style={{
              backgroundColor: theme.primary,
              boxShadow: `0 0 8px ${theme.primary}`,
            }}
          />
          <span className="absolute bottom-1 left-2 h-1.5 w-1.5 rounded-full bg-white" />
          <span
            className="absolute right-1 bottom-3 h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: theme.accent }}
          />
        </div>
        <Orbit className="pointer-events-none absolute h-5 w-5 text-white/70" />
      </div>
    );
  }

  if (kind === "java") {
    return (
      <div className="flex h-28 w-full flex-col justify-between border border-white/10 bg-black/50 p-3 font-mono text-[10px]">
        <div className="flex items-center justify-between text-white/45">
          <span>{"IDENTITY // VERIFIED"}</span>
          <span style={{ color: theme.accent }}>
            {confirmedSkills.length > 0
              ? `${confirmedSkills.length} ACTIVE`
              : "CORE STACK"}
          </span>
        </div>
        <div className="space-y-1 text-[11px] text-white/85">
          <div>class ChinmayAgrawal &#123;</div>
          <div className="pl-3" style={{ color: theme.accent }}>
            role = &quot;{portfolio.identity.role}&quot;;
          </div>
          <div>&#125;</div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-20 w-full items-center justify-between gap-4 overflow-hidden border border-white/10 bg-black/50 px-4">
      <div className="flex items-center gap-1.5">
        {[12, 24, 18, 32, 14, 28, 36, 20, 16, 26, 12, 22, 30, 14].map(
          (h, idx) => (
            <span
              key={idx}
              className="w-1 rounded-full transition-all duration-200"
              style={{
                height: `${
                  hovered
                    ? Math.min(44, h + ((idx + Math.round(pointer.x * 10)) % 14))
                    : h
                }px`,
                backgroundColor: idx % 3 === 0 ? "#ffffff" : theme.primary,
                opacity: hovered ? 0.9 : 0.48,
              }}
            />
          )
        )}
      </div>
      <div className="hidden text-right font-mono text-[10px] tracking-[0.2em] text-white/55 uppercase sm:block">
        ASK ABOUT CHINMAY · JAVA · ARCHITECTURE
      </div>
    </div>
  );
}

function ExperimentBentoCard({
  item,
  index,
  theme,
  portfolio,
  onLaunch,
}: {
  item: PlaygroundStationDef;
  index: number;
  theme: PortfolioTheme;
  portfolio: PortfolioConfig;
  onLaunch: (action: PlaygroundTargetAction) => void;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setPointer({ x: nx, y: ny });
  }, []);

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.05 * index, ease: [0.22, 1, 0.36, 1] }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false);
        setPointer({ x: 0, y: 0 });
      }}
      onPointerMove={onPointerMove}
      onClick={() => onLaunch(item.action)}
      role="button"
      tabIndex={0}
      style={{
        transform: hovered
          ? `perspective(900px) rotateX(${(-pointer.y * 4).toFixed(2)}deg) rotateY(${(
              pointer.x * 4
            ).toFixed(2)}deg) translateY(-2px)`
          : "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)",
        transition: "transform 180ms ease-out, border-color 200ms ease",
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onLaunch(item.action);
        }
      }}
      className={`group relative cursor-pointer overflow-hidden border border-white/12 bg-[#07080b]/84 p-4 backdrop-blur-md hover:border-white/35 sm:p-5 ${item.gridSpan}`}
    >
      {/* Dynamic cursor sheen overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: hovered ? 0.35 : 0,
          background: `radial-gradient(320px circle at ${(pointer.x * 0.5 + 0.5) * 100}% ${
            (pointer.y * 0.5 + 0.5) * 100
          }%, ${theme.glowRgba}, transparent 70%)`,
        }}
      />
      <span className="pointer-events-none absolute -top-1.5 -left-1.5 font-mono text-[10px] text-white/30">
        +
      </span>
      <span className="pointer-events-none absolute -right-1.5 -bottom-1.5 font-mono text-[10px] text-white/30">
        +
      </span>

      <div className="mb-3 flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.22em] uppercase">
        <div className="flex items-center gap-2.5">
          <span style={{ color: theme.primary }}>{item.code}</span>
          <span className="text-white/25">/</span>
          <span className="text-white/45">{item.category}</span>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              backgroundColor: theme.primary,
              boxShadow: `0 0 8px ${theme.primary}`,
            }}
          />
          <span className="hidden text-white/45 sm:inline">{item.status}</span>
        </div>
      </div>

      <MiniPreviewVisual
        kind={item.kind}
        theme={theme}
        pointer={pointer}
        hovered={hovered}
        portfolio={portfolio}
      />

      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-base font-medium tracking-tight text-white sm:text-lg">
            <KindIcon
              kind={item.kind}
              className="h-4 w-4 shrink-0"
              style={{ color: theme.accent }}
            />
            <span>{item.title}</span>
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-white/60 sm:text-[13px]">
            {item.subtitle}
          </p>
        </div>

        <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center border border-white/15 text-white/65 transition-all group-hover:border-white group-hover:bg-white group-hover:text-black">
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
        <div className="flex flex-wrap gap-1.5">
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[9px] tracking-[0.16em] text-white/55 uppercase"
            >
              {tag}
            </span>
          ))}
        </div>

        {item.routeHref && (
          <Link
            href={item.routeHref}
            onClick={(e) => e.stopPropagation()}
            className="font-mono text-[9px] tracking-[0.2em] text-white/45 uppercase transition-colors hover:text-white"
          >
            Route {item.routeHref} →
          </Link>
        )}
      </div>
    </motion.div>
  );
}

/**
 * Interactive Center Core Hold-Ring (matching Screenagers logo-hold-ring mechanic):
 * Click to enter immediately OR press-and-hold to charge the radial ring.
 */
function HoldCoreButton({
  theme,
  onEnter,
}: {
  theme: PortfolioTheme;
  onEnter: () => void;
}) {
  const [holdPct, setHoldPct] = useState(0);
  const holdingRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef(0);

  const cancelHold = useCallback(() => {
    holdingRef.current = false;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setHoldPct(0);
  }, []);

  const beginHold = useCallback(() => {
    holdingRef.current = true;
    startRef.current = performance.now();

    const step = (now: number) => {
      if (!holdingRef.current) return;
      const elapsed = now - startRef.current;
      const pct = Math.min(100, (elapsed / 600) * 100);
      setHoldPct(pct);
      if (pct >= 100) {
        holdingRef.current = false;
        onEnter();
        return;
      }
      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [onEnter]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const r = 24;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - holdPct / 100);

  return (
    <button
      type="button"
      onPointerDown={beginHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onClick={onEnter}
      className="group relative inline-flex items-center gap-3.5 border border-white/25 bg-[#07080b]/85 px-4 py-2 text-left backdrop-blur-md transition-colors hover:border-white"
    >
      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
        <svg viewBox="0 0 56 56" className="h-full w-full -rotate-90">
          <circle
            cx="28"
            cy="28"
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="2"
          />
          <circle
            cx="28"
            cy="28"
            r={r}
            fill="none"
            stroke={theme.primary}
            strokeWidth="3"
            strokeDasharray={c}
            strokeDashoffset={offset}
          />
        </svg>
        <ArrowRight className="absolute h-3.5 w-3.5 text-white transition-transform group-hover:translate-x-0.5" />
      </div>

      <div>
        <div
          className="font-mono text-[9px] tracking-[0.22em] uppercase"
          style={{ color: theme.primary }}
        >
          HOLD OR CLICK CORE
        </div>
        <div className="text-xs font-medium tracking-wide text-white">
          Step Inside 3D Mind
        </div>
      </div>
    </button>
  );
}

export function PlaygroundShowcase({
  viewMode,
  onChangeViewMode,
  hoveredStationId,
  onHoverStation,
  theme,
  portfolio,
  onLaunchAction,
}: {
  viewMode: PlaygroundViewMode;
  onChangeViewMode: (mode: PlaygroundViewMode) => void;
  hoveredStationId: string | null;
  onHoverStation: (id: string | null) => void;
  theme: PortfolioTheme;
  portfolio: PortfolioConfig;
  onLaunchAction: (action: PlaygroundTargetAction) => void;
}) {
  const [filter, setFilter] = useState<PlaygroundFilter>("ALL");

  const visibleItems =
    filter === "ALL"
      ? PLAYGROUND_STATIONS
      : PLAYGROUND_STATIONS.filter((item) => item.category === filter);

  const filters: PlaygroundFilter[] = [
    "ALL",
    "3D & GLSL",
    "BIOMETRIC",
    "SYSTEMS",
    "AI",
  ];

  const hoveredStation =
    PLAYGROUND_STATIONS.find((s) => s.id === hoveredStationId) ?? null;

  // MODE A: INTERACTIVE 3D PLAYGROUND STAGE (Screenagers /playground 3D Spatial Room + Reticles)
  if (viewMode === "stage") {
    return (
      <>
        {/* Starting Stage Atmospheric Entry Effects (Ambient Aura + Sweeping Laser Scanline) */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 0.24, scale: 1 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed top-1/2 left-1/2 z-5 h-[58vmin] w-[58vmin] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[110px]"
          style={{ backgroundColor: theme.primary }}
        />

        <motion.div
          aria-hidden="true"
          initial={{ top: "-4%", opacity: 0.85 }}
          animate={{ top: "106%", opacity: 0 }}
          transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-x-0 z-15 h-[2px]"
          style={{
            background: `linear-gradient(90deg, transparent, ${theme.primary}, #ffffff, ${theme.accent}, transparent)`,
            boxShadow: `0 0 24px ${theme.primary}`,
          }}
        />

        <PlaygroundReticles
          theme={theme}
          hoveredStationId={hoveredStationId}
          onSelectAction={onLaunchAction}
          onHoverStation={onHoverStation}
        />

        {/* Top-left Mode & Stage HUD */}
        <motion.div
          initial={{ opacity: 0, y: -14, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.7, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-x-0 top-16 z-20 flex flex-col justify-between gap-3 px-5 sm:top-20 sm:flex-row sm:items-center sm:px-8"
        >
          <div className="pointer-events-auto">
            <div className="flex items-center gap-2.5 font-mono text-[10px] tracking-[0.26em] uppercase">
              <span style={{ color: theme.primary }}>
                {"CHINMAY // 3D PLAYGROUND"}
              </span>
              <span className="text-white/30">[06 STATIONS]</span>
            </div>
            <p className="mt-1 text-xs text-white/55">
              Hover &amp; click any 3D object in the workshop or switch to Bento Grid / List.
            </p>
          </div>

          <div className="pointer-events-auto inline-flex w-fit items-center border border-white/15 bg-black/75 p-0.5 font-mono text-[10px] tracking-[0.18em] uppercase backdrop-blur-md">
            <button
              type="button"
              onClick={() => onChangeViewMode("stage")}
              className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1.5 text-white"
            >
              <Box className="h-3 w-3" />
              <span>3D Stage</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode("grid")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-white/50 transition-colors hover:text-white"
            >
              <LayoutGrid className="h-3 w-3" />
              <span>Bento Grid</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode("list")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-white/50 transition-colors hover:text-white"
            >
              <List className="h-3 w-3" />
              <span>List</span>
            </button>
          </div>
        </motion.div>

        {/* Bottom Spatial Control Dock: Center Hold-Ring + Hovered Telemetry + All Localhost Portfolio Links */}
        <motion.div
          initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.75, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex flex-col gap-3 px-5 sm:bottom-6 sm:px-8"
        >
          <div className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-end">
            <div className="pointer-events-auto">
              <HoldCoreButton
                theme={theme}
                onEnter={() => onLaunchAction("landing")}
              />
            </div>

            {hoveredStation ? (
              <div className="max-w-md border border-white/20 bg-black/80 px-4 py-2.5 backdrop-blur-md">
                <div className="font-mono text-[9px] tracking-[0.24em] uppercase">
                  <span style={{ color: theme.primary }}>
                    {hoveredStation.code}
                  </span>
                  <span className="text-white/35">{" // "}</span>
                  <span className="text-white">{hoveredStation.title}</span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-white/65">
                  {hoveredStation.subtitle}
                </p>
              </div>
            ) : (
              <div className="hidden border border-white/10 bg-black/65 px-3.5 py-2 font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase backdrop-blur-md md:block">
                {"CLICK ANY 3D RETICLE OR NAVIGATE PORTFOLIO NODES ↓"}
              </div>
            )}
          </div>

          {/* All Portfolio Routes & Acts Quick Bar (everything in localhost:3000 accessible in 1 click) */}
          <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-2 border-t border-white/12 bg-black/75 px-3 py-2 backdrop-blur-md">
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase">
              {CONSTELLATION_NODES.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => onLaunchAction(node.id)}
                  className="border border-white/10 px-2.5 py-1 text-white/65 transition-colors hover:border-white/40 hover:text-white"
                >
                  {node.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => onLaunchAction("chat")}
                className="border px-2.5 py-1 text-white transition-opacity hover:opacity-90"
                style={{
                  borderColor: `${theme.primary}88`,
                  backgroundColor: `${theme.primary}22`,
                }}
              >
                Ask CORTEX AI
              </button>
            </div>

            <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.18em] text-white/45 uppercase">
              <Link href="/face" className="hover:text-white">
                /face
              </Link>
              <Link href="/space" className="hover:text-white">
                /space
              </Link>
              <Link href="/about" className="hover:text-white">
                /about
              </Link>
              <Link href="/projects" className="hover:text-white">
                /projects
              </Link>
            </div>
          </div>
        </motion.div>
      </>
    );
  }

  // MODE B & C: BENTO GRID & LIST INDEX
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, filter: "blur(8px)" }}
      transition={{ duration: 0.5 }}
      className="relative z-20 min-h-screen overflow-y-auto px-5 pt-20 pb-20 sm:px-10 sm:pt-24"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-6 border-b border-white/12 pb-6 lg:flex-row lg:items-end">
          <div>
            <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.3em] uppercase">
              <span style={{ color: theme.primary }}>
                {"CHINMAY // PLAYGROUND"}
              </span>
              <span className="text-white/30">
                [{String(visibleItems.length).padStart(2, "0")}]
              </span>
              <span className="hidden text-white/40 sm:inline">
                EXPERIMENTS &amp; 3D MODULES
              </span>
            </div>

            <KineticHeading
              text={`${portfolio.identity.name} — Playground Index`}
              className="mt-2 text-2xl font-light tracking-tight text-white sm:text-4xl"
            />
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-white/60 sm:text-sm">
              {portfolio.identity.role} · {portfolio.identity.tagline} Switch to the live 3D Stage or select any interactive module below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onLaunchAction("landing")}
              className="inline-flex items-center gap-2.5 border border-white/35 bg-white px-4 py-2.5 text-xs font-medium tracking-wide text-black transition-all hover:opacity-90"
            >
              <span>Enter 3D Mind Story</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <div className="inline-flex items-center border border-white/15 bg-black/60 p-0.5 font-mono text-[10px] tracking-[0.18em] uppercase">
              <button
                type="button"
                onClick={() => onChangeViewMode("stage")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-white/45 transition-colors hover:text-white"
              >
                <Box className="h-3 w-3" />
                <span>3D Stage</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeViewMode("grid")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 transition-colors ${
                  viewMode === "grid"
                    ? "bg-white/15 text-white"
                    : "text-white/45 hover:text-white"
                }`}
              >
                <LayoutGrid className="h-3 w-3" />
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeViewMode("list")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 transition-colors ${
                  viewMode === "list"
                    ? "bg-white/15 text-white"
                    : "text-white/45 hover:text-white"
                }`}
              >
                <List className="h-3 w-3" />
                <span>List</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 py-3">
          <div className="flex flex-wrap gap-1.5">
            {filters.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`border px-2.5 py-1 font-mono text-[10px] tracking-[0.2em] uppercase transition-colors ${
                    active
                      ? "border-white/50 bg-white/12 text-white"
                      : "border-white/10 text-white/45 hover:border-white/25 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="font-mono text-[10px] tracking-[0.22em] text-white/40 uppercase">
            {"FORMAT: BENTO // INDUSTRIAL 3D"}
          </div>
        </div>

        {viewMode === "grid" ? (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-12">
            {visibleItems.map((item, idx) => (
              <ExperimentBentoCard
                key={item.code}
                item={item}
                index={idx}
                theme={theme}
                portfolio={portfolio}
                onLaunch={onLaunchAction}
              />
            ))}
          </div>
        ) : (
          <div className="mt-6 divide-y divide-white/12 border border-white/12 bg-[#07080b]/85 backdrop-blur-md">
            {visibleItems.map((item, idx) => (
              <motion.button
                key={item.code}
                type="button"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, delay: 0.04 * idx }}
                onClick={() => onLaunchAction(item.action)}
                className="group flex w-full flex-col gap-3 px-4 py-4 text-left transition-colors hover:bg-white/[0.04] sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="flex items-center gap-4">
                  <span
                    className="font-mono text-[11px] tracking-[0.22em]"
                    style={{ color: theme.primary }}
                  >
                    {item.code}
                  </span>
                  <KindIcon kind={item.kind} className="h-4 w-4 text-white/60" />
                  <div>
                    <div className="text-sm font-medium text-white sm:text-base">
                      {item.title}
                    </div>
                    <div className="text-xs text-white/50">{item.subtitle}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-auto">
                  <div className="hidden flex-wrap gap-1.5 lg:flex">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="border border-white/12 px-2 py-0.5 font-mono text-[9px] tracking-[0.16em] text-white/55 uppercase"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 border border-white/15 px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] text-white/75 uppercase transition-colors group-hover:border-white group-hover:bg-white group-hover:text-black">
                    <span>Open</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </motion.section>
  );
}
