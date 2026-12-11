"use client";

import { useEffect, useRef } from "react";
import type { PortfolioTheme } from "@/data/themes";

/**
 * Ultra-lightweight cinematic sci-fi corner framing brackets, subtle scanline film grain,
 * and real-time pointer coordinate telemetry updated via DOM ref (zero React re-renders).
 */
export function CinematicHudFrame({
  theme,
  hideCoords,
}: {
  theme: PortfolioTheme;
  hideCoords?: boolean;
}) {
  const coordRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (hideCoords) return;
    const onMove = (e: PointerEvent) => {
      if (!coordRef.current) return;
      const nx = ((e.clientX / Math.max(1, window.innerWidth)) * 2 - 1).toFixed(2);
      const ny = (-((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1)).toFixed(2);
      coordRef.current.textContent = `VEC (${nx}, ${ny})`;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [hideCoords]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-20">
      {/* Subtle filmic scanline texture */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.4) 0px, rgba(255,255,255,0.4) 1px, transparent 1px, transparent 4px)",
        }}
      />

      {/* Precision Corner Brackets */}
      <div
        className="absolute top-3 left-3 h-4 w-4 border-t border-l opacity-35 sm:top-5 sm:left-5"
        style={{ borderColor: theme.accent }}
      />
      <div
        className="absolute top-3 right-3 h-4 w-4 border-t border-r opacity-35 sm:top-5 sm:right-5"
        style={{ borderColor: theme.accent }}
      />
      <div
        className="absolute bottom-3 left-3 h-4 w-4 border-b border-l opacity-35 sm:bottom-5 sm:left-5"
        style={{ borderColor: theme.accent }}
      />
      <div
        className="absolute right-3 bottom-3 h-4 w-4 border-r border-b opacity-35 sm:right-5 sm:bottom-5"
        style={{ borderColor: theme.accent }}
      />

      {!hideCoords && (
        <span
          ref={coordRef}
          className="absolute right-8 bottom-3 hidden font-mono text-[9px] tracking-[0.2em] text-white/30 uppercase lg:inline"
        >
          VEC (0.00, 0.00)
        </span>
      )}
    </div>
  );
}
