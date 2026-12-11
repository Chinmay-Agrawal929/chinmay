"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Brain, Eye } from "lucide-react";
import { usePortfolioContext } from "@/context/PortfolioContext";
import { MagneticButton } from "@/components/MagneticButton";
import { TransitionCurtainFX } from "@/components/TransitionFX";
import type { FaceBrainMode } from "@/components/three/FaceBrainCanvas";

const FaceBrainCanvas = dynamic(
  () =>
    import("@/components/three/FaceBrainCanvas").then((m) => ({
      default: m.FaceBrainCanvas,
    })),
  { ssr: false }
);

export default function FaceExperiencePage() {
  const router = useRouter();
  const {
    mounted,
    isMobile,
    reducedMotion,
    theme,
    portfolio,
    setActiveTrackOverride,
  } = usePortfolioContext();
  const [mode, setMode] = useState<FaceBrainMode>("face");
  const [exiting, setExiting] = useState(false);
  const [ready, setReady] = useState(false);
  const scrollProgressRef = useRef(0);
  const scrollVelocityRef = useRef(0);
  const lastYRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const docH = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const y = window.scrollY;
      const p = Math.max(0, Math.min(1, y / docH));
      scrollVelocityRef.current = Math.max(-4, Math.min(4, (y - lastYRef.current) * 0.04));
      lastYRef.current = y;
      scrollProgressRef.current = p;
      setMode(p > 0.52 ? "brain" : "face");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setActiveTrackOverride(mode === "brain" ? "brain" : "intro");
    return () => setActiveTrackOverride(null);
  }, [mode, setActiveTrackOverride]);

  const selectMode = (next: FaceBrainMode) => {
    setMode(next);
    const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: next === "brain" ? maxY * 0.9 : 0, behavior: "smooth" });
  };

  const warpToSpace = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(() => {
      router.push("/space");
    }, 620);
  };

  return (
    <main className="relative flex min-h-[190vh] flex-col justify-between bg-[#050505] px-6 pt-24 pb-24 sm:px-12">
      {mounted && (
        <FaceBrainCanvas
          mode={mode}
          exiting={exiting}
          scrollProgressRef={scrollProgressRef}
          scrollVelocityRef={scrollVelocityRef}
          theme={theme}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          onReady={() => setReady(true)}
        />
      )}

      <TransitionCurtainFX
        triggerKey={`face-mode-${mode}`}
        theme={theme}
        variant={mode === "brain" ? "vortex-portal" : "quantum-iris"}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 bg-[radial-gradient(circle_at_center,transparent_48%,rgba(5,5,5,0.82)_100%)]"
      />

      <div className="sticky top-24 z-20 flex h-[calc(100vh-11rem)] flex-col justify-between">

      {/* Top Status */}
      <div className="relative z-20 flex items-center justify-between">
        <div
          className="font-mono text-[10px] tracking-[0.32em] uppercase"
          style={{ color: theme.primary }}
        >
          ACT 02 / {mode === "face" ? "LIVING PARTICLE PORTRAIT" : "NEURAL BRAIN TRANSFORMATION"}
        </div>

        <div className="inline-flex border border-white/15 bg-[#050505]/75 p-0.5 backdrop-blur-md">
          <button
            type="button"
            onClick={() => selectMode("face")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors"
            style={{
              backgroundColor: mode === "face" ? "rgba(255,255,255,0.1)" : "transparent",
              color: mode === "face" ? theme.accent : "rgba(255,255,255,0.5)",
            }}
          >
            <Eye className="h-3 w-3" />
            <span>Particle Face</span>
          </button>
          <button
            type="button"
            onClick={() => selectMode("brain")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors"
            style={{
              backgroundColor: mode === "brain" ? "rgba(255,255,255,0.1)" : "transparent",
              color: mode === "brain" ? theme.accent : "rgba(255,255,255,0.5)",
            }}
          >
            <Brain className="h-3 w-3" />
            <span>3D Brain</span>
          </button>
        </div>
      </div>

      {/* Bottom Identity & Warp Transition CTA */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: ready && !exiting ? 1 : 0, y: ready && !exiting ? 0 : 16 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 mt-auto flex flex-col justify-between gap-6 sm:flex-row sm:items-end"
      >
        <div className="max-w-md">
          <div
            className="font-mono text-[10px] tracking-[0.34em] uppercase"
            style={{ color: theme.primary }}
          >
            {portfolio.identity.role}
          </div>
          <h1 className="mt-1.5 text-2xl font-light tracking-[0.18em] text-white uppercase sm:text-4xl">
            {portfolio.identity.name}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-white/70 sm:text-sm">
            {mode === "face"
              ? "32,000 living particles sculpted from your portrait — move your cursor to see natural eye tracking."
              : "Particles dissolve and reorganize into dual cerebral hemispheres and pulsing neural pathways."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => selectMode(mode === "face" ? "brain" : "face")}
            className="border border-white/15 bg-[#050505]/70 px-4 py-2.5 font-mono text-[10px] tracking-[0.2em] text-white/80 uppercase backdrop-blur-md transition-colors hover:border-white/50 hover:text-white"
          >
            {mode === "face" ? "Morph into 3D Brain" : "Reconstruct Face"}
          </button>

          <MagneticButton
            onClick={warpToSpace}
            className="inline-flex items-center gap-2.5 border border-white/25 bg-white/[0.06] px-5 py-2.5 font-mono text-[10px] tracking-[0.22em] text-white uppercase backdrop-blur-md transition-colors hover:border-white"
          >
            <span>Enter Neural Space</span>
            <ArrowRight className="h-3.5 w-3.5" style={{ color: theme.accent }} />
          </MagneticButton>
        </div>
      </motion.div>
      </div>
    </main>
  );
}
