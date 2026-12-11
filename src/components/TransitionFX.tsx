"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { PortfolioTheme } from "@/data/themes";

export type TransitionVariant =
  | "quantum-iris"
  | "neural-warp"
  | "cyber-shutter"
  | "hologram-glitch"
  | "matrix-grid"
  | "vortex-portal"
  | "prism-split"
  | "shockwave-pulse";

export function resolveTransitionVariant(key: string): TransitionVariant {
  if (key.includes("face") || key === "/") return "quantum-iris";
  if (key.includes("brain")) return "vortex-portal";
  if (key.includes("space") || key.includes("constellation")) return "neural-warp";
  if (key.includes("about")) return "cyber-shutter";
  if (key.includes("skills")) return "prism-split";
  if (key.includes("projects")) return "shockwave-pulse";
  if (key.includes("contact")) return "matrix-grid";
  return "hologram-glitch";
}

/**
 * Multi-mode futuristic transition overlay with 8 distinct visual transitions:
 * 1. quantum-iris     2. neural-warp      3. cyber-shutter   4. hologram-glitch
 * 5. matrix-grid      6. vortex-portal    7. prism-split     8. shockwave-pulse
 */
export function TransitionCurtainFX({
  triggerKey,
  theme,
  variant,
}: {
  triggerKey: string;
  theme: PortfolioTheme;
  variant?: TransitionVariant;
}) {
  const mode = variant ?? resolveTransitionVariant(triggerKey);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={triggerKey}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
      >
        {mode === "quantum-iris" && (
          <>
            <motion.div
              initial={{ scale: 0.25, rotate: -65, opacity: 0.92 }}
              animate={{ scale: 2.35, rotate: 65, opacity: 0 }}
              transition={{ duration: 0.88, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-1/2 left-1/2 h-[68vmin] w-[68vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed"
              style={{ borderColor: theme.accent }}
            />
            <motion.div
              initial={{ scale: 0.18, rotate: 70, opacity: 0.88 }}
              animate={{ scale: 1.95, rotate: -70, opacity: 0 }}
              transition={{ duration: 0.82, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-1/2 left-1/2 h-[44vmin] w-[44vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border"
              style={{
                borderColor: theme.primary,
                boxShadow: `0 0 55px ${theme.glowRgba}`,
              }}
            />
            <motion.div
              initial={{ opacity: 0.55 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.72 }}
              className="absolute inset-0"
              style={{
                background: `radial-gradient(circle at center, ${theme.glowRgba} 0%, transparent 65%)`,
              }}
            />
          </>
        )}

        {mode === "neural-warp" && (
          <>
            <motion.div
              initial={{ scale: 0.2, opacity: 0.9 }}
              animate={{ scale: 2.5, opacity: 0 }}
              transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
              style={{
                background: `radial-gradient(circle at center, #FFFFFF 0%, ${theme.primary} 22%, transparent 68%)`,
              }}
            />
            {Array.from({ length: 10 }).map((_, idx) => (
              <motion.div
                key={idx}
                initial={{ scaleX: 0.08, opacity: 0.88, rotate: idx * 18 }}
                animate={{ scaleX: 2.9, opacity: 0, rotate: idx * 18 }}
                transition={{ duration: 0.74, delay: idx * 0.014 }}
                className="absolute top-1/2 left-1/2 h-[1.5px] w-screen -translate-x-1/2 -translate-y-1/2"
                style={{
                  background: `linear-gradient(90deg, transparent, ${theme.accent}, #FFFFFF, ${theme.primary}, transparent)`,
                }}
              />
            ))}
          </>
        )}

        {mode === "cyber-shutter" && (
          <div className="absolute inset-0 flex flex-col">
            {Array.from({ length: 8 }).map((_, idx) => (
              <motion.div
                key={idx}
                initial={{ x: "0%", opacity: 0.82 }}
                animate={{
                  x: idx % 2 === 0 ? "-106%" : "106%",
                  opacity: 0,
                }}
                transition={{
                  duration: 0.7,
                  delay: idx * 0.028,
                  ease: [0.76, 0, 0.24, 1],
                }}
                className="flex-1 border-b border-white/12 bg-[#050505]"
                style={{
                  boxShadow: `inset 0 0 32px ${theme.glowRgba}`,
                }}
              />
            ))}
          </div>
        )}

        {mode === "hologram-glitch" && (
          <>
            <motion.div
              initial={{ top: "-5%", opacity: 0.95 }}
              animate={{ top: "105%", opacity: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 h-[3px]"
              style={{
                background: `linear-gradient(90deg, transparent, ${theme.primary}, #FFFFFF, ${theme.accent}, transparent)`,
                boxShadow: `0 0 30px ${theme.primary}`,
              }}
            />
            <motion.div
              initial={{ top: "102%", opacity: 0.72 }}
              animate={{ top: "-6%", opacity: 0 }}
              transition={{ duration: 0.6, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 h-[1.5px]"
              style={{ backgroundColor: theme.accent }}
            />
            <motion.div
              initial={{ opacity: 0.36, x: -16 }}
              animate={{ opacity: 0, x: 0 }}
              transition={{ duration: 0.48 }}
              className="absolute inset-0"
              style={{
                background: `repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,0.04) 4px)`,
              }}
            />
          </>
        )}

        {mode === "matrix-grid" && (
          <>
            <motion.div
              initial={{ opacity: 0.6, scale: 1.18 }}
              animate={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
              style={{
                backgroundImage: `linear-gradient(${theme.primary}34 1px, transparent 1px), linear-gradient(90deg, ${theme.primary}34 1px, transparent 1px)`,
                backgroundSize: "48px 48px",
              }}
            />
            <motion.div
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.68 }}
              className="absolute inset-0"
              style={{
                background: `radial-gradient(circle at center, ${theme.glowRgba} 0%, transparent 72%)`,
              }}
            />
          </>
        )}

        {mode === "vortex-portal" && (
          <>
            {[0, 1, 2, 3].map((ring) => (
              <motion.div
                key={ring}
                initial={{
                  scale: 1.8 - ring * 0.28,
                  rotate: ring % 2 === 0 ? -90 : 90,
                  opacity: 0.75,
                }}
                animate={{
                  scale: 0.15,
                  rotate: ring % 2 === 0 ? 120 : -120,
                  opacity: 0,
                }}
                transition={{
                  duration: 0.82,
                  delay: ring * 0.055,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="absolute top-1/2 left-1/2 h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dotted"
                style={{
                  borderColor: ring % 2 === 0 ? theme.primary : theme.accent,
                  boxShadow: `0 0 24px ${theme.glowRgba}`,
                }}
              />
            ))}
          </>
        )}

        {mode === "prism-split" && (
          <>
            <motion.div
              initial={{ x: "-35%", y: "-35%", opacity: 0.72 }}
              animate={{ x: "110%", y: "110%", opacity: 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-0 left-0 h-[160vh] w-48 -rotate-45"
              style={{
                background: `linear-gradient(90deg, transparent, ${theme.primary}66, #FFFFFF88, ${theme.accent}66, transparent)`,
              }}
            />
            <motion.div
              initial={{ x: "110%", y: "110%", opacity: 0.65 }}
              animate={{ x: "-45%", y: "-45%", opacity: 0 }}
              transition={{ duration: 0.78, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-0 left-0 h-[160vh] w-28 -rotate-45"
              style={{
                background: `linear-gradient(90deg, transparent, ${theme.accent}88, transparent)`,
              }}
            />
          </>
        )}

        {mode === "shockwave-pulse" && (
          <>
            {[0, 1, 2].map((w) => (
              <motion.div
                key={w}
                initial={{ scale: 0.1, opacity: 0.9 }}
                animate={{ scale: 2.5, opacity: 0 }}
                transition={{
                  duration: 0.85,
                  delay: w * 0.09,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="absolute top-1/2 left-1/2 h-[55vmin] w-[55vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
                style={{
                  borderColor: w === 1 ? "#FFFFFF" : theme.primary,
                  boxShadow: `0 0 36px ${theme.glowRgba}`,
                }}
              />
            ))}
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

/**
 * Staggered kinetic word-by-word reveal with subtle unblur for headings.
 */
export function KineticHeading({
  text,
  className = "",
  as = "h1",
  delay = 0,
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "p";
  delay?: number;
}) {
  const words = text.split(" ");
  const Tag = motion[as];

  return (
    <Tag
      className={className}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.045,
            delayChildren: delay,
          },
        },
      }}
    >
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          className="mr-[0.26em] inline-block"
          variants={{
            hidden: { opacity: 0, y: 14, filter: "blur(7px)" },
            visible: {
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
              transition: { duration: 0.58, ease: [0.22, 1, 0.36, 1] },
            },
          }}
        >
          {word}
        </motion.span>
      ))}
    </Tag>
  );
}
