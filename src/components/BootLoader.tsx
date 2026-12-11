"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { PortfolioTheme } from "@/data/themes";
import { ChinmayLogo } from "./ChinmayLogo";

const BOOT_TELEMETRY = [
  "SYS // INITIALIZING WEBGL2 GPU PIPELINE",
  "CALIBRATING 32,000-PARTICLE FACE MATRIX",
  "MOUNTING BINOCULAR GAZE KINEMATICS",
  "LINKING 360 NEURON CONSTELLATION",
  "READY // ENTERING CHINMAY PLAYGROUND",
];

export function BootLoader({
  theme,
  onComplete,
}: {
  theme: PortfolioTheme;
  onComplete: () => void;
}) {
  const [pct, setPct] = useState(0);
  const completedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const doneTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const startMs = performance.now();
    const durationMs = 1350;

    const tick = (now: number) => {
      const elapsed = now - startMs;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 2.2);
      const nextPct = Math.min(100, Math.round(eased * 100));
      setPct(nextPct);

      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else if (!completedRef.current) {
        completedRef.current = true;
        doneTimerRef.current = window.setTimeout(() => {
          onComplete();
        }, 240);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      if (doneTimerRef.current !== null) window.clearTimeout(doneTimerRef.current);
    };
  }, [onComplete]);

  const stageIdx = Math.min(
    BOOT_TELEMETRY.length - 1,
    Math.floor((pct / 100) * BOOT_TELEMETRY.length)
  );
  const formattedPct = String(pct).padStart(3, "0");

  // SVG circular dial arc geometry
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - pct / 100);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02, filter: "blur(8px)" }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#050505] p-6 sm:p-10"
    >
      {/* Top corner technical framing */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-4">
          <ChinmayLogo theme={theme} size="md" showWordmark />
          <div className="hidden border-l border-white/15 pl-4 font-mono text-[10px] tracking-[0.26em] text-white/45 uppercase sm:block">
            {"SYS // DIAL RETICLE INIT"}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (completedRef.current) return;
            completedRef.current = true;
            onComplete();
          }}
          className="border border-white/15 px-3 py-1.5 font-mono text-[10px] tracking-[0.22em] text-white/55 uppercase transition-colors hover:border-white/40 hover:text-white"
        >
          Skip Boot →
        </button>
      </div>

      {/* Center Circular Dial Reticle (Screenagers-inspired Boot Dial) */}
      <div className="mx-auto flex flex-col items-center justify-center gap-6">
        <div className="relative flex h-56 w-56 items-center justify-center sm:h-64 sm:w-64">
          {/* Corner Crosshairs around Dial */}
          <span className="absolute top-0 left-0 font-mono text-[11px] text-white/30">
            +
          </span>
          <span className="absolute top-0 right-0 font-mono text-[11px] text-white/30">
            +
          </span>
          <span className="absolute bottom-0 left-0 font-mono text-[11px] text-white/30">
            +
          </span>
          <span className="absolute right-0 bottom-0 font-mono text-[11px] text-white/30">
            +
          </span>

          <svg
            viewBox="0 0 200 200"
            className="h-full w-full -rotate-90"
            aria-hidden="true"
          >
            {/* Outer segmented calibration ring */}
            <circle
              cx="100"
              cy="100"
              r="92"
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
              strokeDasharray="3 7"
            />
            {/* Inner track */}
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="2"
            />
            {/* Active dial progress arc */}
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke={theme.primary}
              strokeWidth="3"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{
                filter: `drop-shadow(0 0 10px ${theme.primary})`,
              }}
            />
          </svg>

          {/* Center Numeric Counter */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <div className="font-mono text-[9px] tracking-[0.28em] text-white/45 uppercase">
              LOADING
            </div>
            <div className="mt-1 font-mono text-4xl font-light tracking-tight text-white tabular-nums sm:text-5xl">
              {formattedPct}
            </div>
            <div
              className="mt-1.5 h-1 w-8 rounded-full"
              style={{
                backgroundColor: theme.primary,
                boxShadow: `0 0 12px ${theme.primary}`,
              }}
            />
          </div>
        </div>

        <div className="text-center">
          <div
            className="font-mono text-[10px] tracking-[0.26em] uppercase"
            style={{ color: theme.accent }}
          >
            [{BOOT_TELEMETRY[stageIdx]}]
          </div>
          <p className="mt-1.5 font-mono text-[10px] tracking-[0.18em] text-white/40 uppercase">
            Better with speakers on · Move pointer &amp; interact
          </p>
        </div>
      </div>

      {/* Bottom Corner Telemetry */}
      <div className="flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[10px] tracking-[0.22em] text-white/40 uppercase">
        <span>WEBGL2 // THREE.JS // GLSL</span>
        <span>00 // PLAYGROUND STAGE</span>
      </div>
    </motion.div>
  );
}
