"use client";

import type { ConstellationNodeId } from "@/data/portfolio";
import type { PortfolioTheme } from "@/data/themes";
import { KERAGO_NODES } from "./three/KeragoConstellation";

const labelElementRegistry = new Map<string, HTMLDivElement>();

export function updateNeuronLabelPosition(
  id: string,
  sx: number,
  sy: number,
  opacity: number
): void {
  const el = labelElementRegistry.get(id);
  if (!el) return;
  if (opacity <= 0.01) {
    el.style.opacity = "0";
    return;
  }
  el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
  el.style.opacity = opacity.toFixed(2);
}

export function KeragoNeuronLabels({
  theme,
  activeNode,
  hoveredNode,
}: {
  theme: PortfolioTheme;
  activeNode: ConstellationNodeId | null;
  hoveredNode: ConstellationNodeId | "you" | null;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-15 overflow-hidden"
    >
      {KERAGO_NODES.map((node) => {
        const isBlue = node.style === "visitor-you" || activeNode === node.id;
        const isActiveOrHovered =
          activeNode === node.id || hoveredNode === node.id;

        return (
          <div
            key={node.id}
            ref={(el) => {
              if (el) labelElementRegistry.set(node.id, el);
              else labelElementRegistry.delete(node.id);
            }}
            className="fixed top-0 left-0 opacity-0 transition-opacity duration-200 will-change-transform"
          >
            <span
              className="select-none whitespace-nowrap text-[11px] font-normal tracking-wide transition-colors duration-200"
              style={{
                color: isBlue
                  ? theme.primary
                  : isActiveOrHovered
                  ? "#FFFFFF"
                  : "rgba(255,255,255,0.74)",
                textShadow: "0 1px 10px rgba(0,0,0,0.95)",
              }}
            >
              {node.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
