"use client";

import type { PortfolioTheme } from "@/data/themes";
import {
  PLAYGROUND_STATIONS,
  type PlaygroundTargetAction,
} from "./PlaygroundStationsData";

const reticleRegistry = new Map<string, HTMLButtonElement>();

export function updatePlaygroundReticlePosition(
  id: string,
  sx: number,
  sy: number,
  opacity: number
): void {
  const el = reticleRegistry.get(id);
  if (!el) return;
  if (opacity <= 0.02) {
    el.style.opacity = "0";
    el.style.pointerEvents = "none";
    return;
  }
  el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
  el.style.opacity = opacity.toFixed(2);
  el.style.pointerEvents = "auto";
}

export function PlaygroundReticles({
  theme,
  hoveredStationId,
  onSelectAction,
  onHoverStation,
}: {
  theme: PortfolioTheme;
  hoveredStationId: string | null;
  onSelectAction: (action: PlaygroundTargetAction) => void;
  onHoverStation: (id: string | null) => void;
}) {
  return (
    <div
      aria-label="Interactive 3D playground stations"
      className="pointer-events-none fixed inset-0 z-15 overflow-hidden"
    >
      {PLAYGROUND_STATIONS.map((stn) => {
        const hovered = hoveredStationId === stn.id;

        return (
          <button
            key={stn.id}
            type="button"
            ref={(el) => {
              if (el) reticleRegistry.set(stn.id, el);
              else reticleRegistry.delete(stn.id);
            }}
            onClick={() => onSelectAction(stn.action)}
            onMouseEnter={() => onHoverStation(stn.id)}
            onMouseLeave={() => onHoverStation(null)}
            className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 text-left opacity-0 transition-opacity duration-200 will-change-transform focus:outline-none"
          >
            <div className="relative flex flex-col items-center">
              {/* Screenagers Rotating 45deg Diamond POI Node */}
              <span
                className="block h-2.5 w-2.5 rotate-45 transition-transform duration-200"
                style={{
                  transform: `rotate(45deg) scale(${hovered ? 1.45 : 1})`,
                  backgroundColor: hovered ? "#ffffff" : theme.primary,
                  boxShadow: `0 0 12px ${hovered ? "#ffffff" : theme.primary}`,
                }}
              />

              {/* Corner-Bracket Bounding Reticle + Label */}
              <div
                className={`relative mt-2.5 border border-transparent px-2.5 py-1 transition-all duration-200 ${
                  hovered
                    ? "bg-black/82 backdrop-blur-md"
                    : "bg-black/55 backdrop-blur-sm"
                }`}
                style={{
                  borderColor: hovered
                    ? `${theme.primary}88`
                    : "rgba(255,255,255,0.12)",
                }}
              >
                {/* Tactical corner L-ticks */}
                <span
                  className="pointer-events-none absolute -top-px -left-px h-1.5 w-1.5 border-t border-l"
                  style={{ borderColor: hovered ? "#fff" : theme.primary }}
                />
                <span
                  className="pointer-events-none absolute -top-px -right-px h-1.5 w-1.5 border-t border-r"
                  style={{ borderColor: hovered ? "#fff" : theme.primary }}
                />
                <span
                  className="pointer-events-none absolute -bottom-px -left-px h-1.5 w-1.5 border-b border-l"
                  style={{ borderColor: hovered ? "#fff" : theme.primary }}
                />
                <span
                  className="pointer-events-none absolute -right-px -bottom-px h-1.5 w-1.5 border-r border-b"
                  style={{ borderColor: hovered ? "#fff" : theme.primary }}
                />

                <div className="flex items-center gap-2 whitespace-nowrap font-mono text-[9px] tracking-[0.2em] uppercase">
                  <span style={{ color: theme.primary }}>{stn.code}</span>
                  <span className="text-white/30">{"//"}</span>
                  <span className="text-white">{stn.shortLabel}</span>
                </div>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
