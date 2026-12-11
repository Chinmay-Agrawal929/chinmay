"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import type { ConstellationNodeId } from "@/data/portfolio";
import { usePortfolioContext } from "@/context/PortfolioContext";
import { KeragoNeuronLabels } from "@/components/KeragoNeuronLabels";
import { SectionOverlay } from "@/components/sections/SectionOverlay";

const SpaceUniverseCanvas = dynamic(
  () =>
    import("@/components/three/SpaceUniverseCanvas").then((m) => ({
      default: m.SpaceUniverseCanvas,
    })),
  { ssr: false }
);

export default function SpaceConstellationPage() {
  const {
    mounted,
    isMobile,
    reducedMotion,
    theme,
    portfolio,
    setStudioOpen,
    setActiveTrackOverride,
  } = usePortfolioContext();

  const [activeNode, setActiveNode] = useState<ConstellationNodeId | null>(null);
  const [hoveredNode, setHoveredNode] = useState<ConstellationNodeId | null>(null);
  const [selectedProjectIndex, setSelectedProjectIndex] = useState(0);
  const [zoomCommand, setZoomCommand] = useState({
    seq: 0,
    delta: 0,
    reset: false,
  });

  useEffect(() => {
    setActiveTrackOverride(activeNode ?? "constellation");
    return () => setActiveTrackOverride(null);
  }, [activeNode, setActiveTrackOverride]);

  const applyZoomDelta = useCallback((delta: number) => {
    setZoomCommand((prev) => ({ seq: prev.seq + 1, delta, reset: false }));
  }, []);

  const resetView = useCallback(() => {
    setZoomCommand((prev) => ({ seq: prev.seq + 1, delta: 0, reset: true }));
  }, []);

  return (
    <main className="relative h-screen w-full overflow-hidden bg-[#050505]">
      {mounted && (
        <SpaceUniverseCanvas
          theme={theme}
          zoomCommand={zoomCommand}
          activeNode={activeNode}
          hoveredNode={hoveredNode}
          onHoverNode={setHoveredNode}
          onSelectNode={setActiveNode}
          portfolio={portfolio}
          selectedProjectIndex={selectedProjectIndex}
          onSelectProjectIndex={setSelectedProjectIndex}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
        />
      )}

      <KeragoNeuronLabels
        theme={theme}
        activeNode={activeNode}
        hoveredNode={hoveredNode}
      />

      {/* Subtle Cosmic Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 bg-[radial-gradient(circle_at_center,transparent_56%,rgba(5,5,5,0.72)_100%)]"
      />

      {/* Top-Left Deep Space Telemetry */}
      <div className="pointer-events-none fixed top-20 left-5 z-20 sm:left-8">
        <div
          className="font-mono text-[10px] tracking-[0.32em] uppercase"
          style={{ color: theme.primary }}
        >
          ACT 03 / 360° NEURAL SPACE
        </div>
        {!activeNode && (
          <p className="mt-1.5 font-mono text-[10px] tracking-[0.18em] text-white/55 uppercase">
            Drag to rotate 360° · Scroll to zoom · Click any neuron
          </p>
        )}
      </div>

      {/* Left-Edge Space Zoom & Reset Controls */}
      {!activeNode && (
        <div className="fixed top-1/2 left-4 z-20 hidden -translate-y-1/2 flex-col items-center gap-2.5 sm:left-8 sm:flex">
          <button
            type="button"
            onClick={() => applyZoomDelta(2.2)}
            aria-label="Zoom closer into space"
            className="border border-white/15 bg-[#050505]/75 p-1.5 text-white/65 backdrop-blur-md transition-colors hover:border-white/50 hover:text-white"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => applyZoomDelta(-2.2)}
            aria-label="Zoom wider into space"
            className="border border-white/15 bg-[#050505]/75 p-1.5 text-white/65 backdrop-blur-md transition-colors hover:border-white/50 hover:text-white"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={resetView}
            aria-label="Reset 360 space camera"
            className="border border-white/15 bg-[#050505]/75 p-1.5 text-white/50 backdrop-blur-md transition-colors hover:border-white/50 hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      )}

      {activeNode && (
        <div className="fixed bottom-20 left-6 z-20 hidden sm:block">
          <Link
            href={`/${activeNode}`}
            className="border border-white/15 bg-[#050505]/80 px-3.5 py-2 font-mono text-[10px] tracking-[0.2em] uppercase backdrop-blur-md transition-colors hover:border-white/50 hover:text-white"
            style={{ color: theme.accent }}
          >
            Open /{activeNode} Full Page ↗
          </Link>
        </div>
      )}

      <SectionOverlay
        activeNode={activeNode}
        portfolio={portfolio}
        selectedProjectIndex={selectedProjectIndex}
        onSelectProjectIndex={setSelectedProjectIndex}
        onClose={() => setActiveNode(null)}
        onSelectNode={setActiveNode}
        onOpenStudio={() => setStudioOpen(true)}
      />
    </main>
  );
}
