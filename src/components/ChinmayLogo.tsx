"use client";

import { motion } from "framer-motion";
import type { PortfolioTheme } from "@/data/themes";

export function ChinmayLogo({
  theme,
  size = "sm",
  showWordmark = true,
  compact = false,
}: {
  theme: PortfolioTheme;
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  compact?: boolean;
}) {
  const iconDim = size === "lg" ? 46 : size === "md" ? 36 : 28;

  return (
    <span className="group inline-flex items-center gap-2.5 select-none">
      {/* Animating Geometric CA Neural Emblem */}
      <span
        className="relative flex shrink-0 items-center justify-center"
        style={{ width: iconDim, height: iconDim }}
      >
        {/* Soft Radial Theme Aura */}
        <motion.span
          aria-hidden="true"
          animate={{ scale: [0.92, 1.15, 0.92], opacity: [0.22, 0.48, 0.22] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute inset-0 rounded-full blur-md"
          style={{ backgroundColor: theme.primary }}
        />

        <svg
          viewBox="0 0 64 64"
          width={iconDim}
          height={iconDim}
          className="relative overflow-visible"
          aria-hidden="true"
        >
          {/* Outer Counter-Rotating Orbital Calibration Ring */}
          <motion.circle
            cx="32"
            cy="32"
            r="29"
            fill="none"
            stroke={theme.accent}
            strokeOpacity="0.48"
            strokeWidth="1.2"
            strokeDasharray="16 8 4 8"
            animate={{ rotate: 360 }}
            transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "32px 32px" }}
          />

          {/* Inner Reverse Orbital Ring */}
          <motion.circle
            cx="32"
            cy="32"
            r="23"
            fill="none"
            stroke={theme.primary}
            strokeOpacity="0.65"
            strokeWidth="1.1"
            strokeDasharray="10 12"
            animate={{ rotate: -360 }}
            transition={{ duration: 11, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "32px 32px" }}
          />

          {/* Faceted Neural Hexagonal Frame */}
          <motion.polygon
            points="32,7 53,19.5 53,44.5 32,57 11,44.5 11,19.5"
            fill="rgba(5,5,5,0.75)"
            stroke="rgba(255,255,255,0.34)"
            strokeWidth="1.3"
            initial={{ pathLength: 0.2, opacity: 0.5 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Geometric 'C' Monogram Outer Arc */}
          <motion.path
            d="M 35 20 L 23.5 20 L 17.5 26.5 L 17.5 37.5 L 23.5 44 L 35 44"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          />

          {/* Interlocking Angular 'A' Bridge */}
          <motion.path
            d="M 27.5 44 L 36.5 20 L 45.5 44"
            fill="none"
            stroke={theme.accent}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.0, delay: 0.15, ease: "easeOut" }}
          />

          {/* Horizontal Neural Synapse Crossbar */}
          <motion.line
            x1="31"
            y1="35.5"
            x2="42"
            y2="35.5"
            stroke={theme.primary}
            strokeWidth="2.2"
            strokeLinecap="round"
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* Orbiting Spark Vertex on Outer Rim */}
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 5.5, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "32px 32px" }}
          >
            <circle
              cx="32"
              cy="3"
              r="2.2"
              fill="#FFFFFF"
              style={{ filter: `drop-shadow(0 0 6px ${theme.primary})` }}
            />
          </motion.g>

          {/* Pulsing Center Diamond Core */}
          <motion.rect
            x="34.5"
            y="24.5"
            width="4"
            height="4"
            fill={theme.primary}
            animate={{
              scale: [0.85, 1.35, 0.85],
              opacity: [0.75, 1, 0.75],
            }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            style={{
              transformOrigin: "36.5px 26.5px",
              transform: "rotate(45deg)",
              filter: `drop-shadow(0 0 5px ${theme.primary})`,
            }}
          />
        </svg>
      </span>

      {/* Companion Kinetic Wordmark */}
      {showWordmark && (
        <span className="flex flex-col text-left leading-none">
          <span className="flex items-center gap-1.5 text-xs font-medium tracking-[0.24em] text-white uppercase transition-colors group-hover:text-white sm:text-sm">
            <span>CHINMAY</span>
            {!compact && (
              <span
                className="font-mono text-[9px] tracking-[0.18em] opacity-80"
                style={{ color: theme.primary }}
              >
                .CA
              </span>
            )}
          </span>
          {!compact && (
            <span className="mt-0.5 hidden font-mono text-[8px] tracking-[0.26em] text-white/45 uppercase sm:inline">
              {"JAVA // AI ARCHITECT"}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
