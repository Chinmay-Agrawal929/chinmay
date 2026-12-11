"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, SlidersHorizontal } from "lucide-react";
import { ConstellationNodeId, PortfolioConfig } from "@/data/portfolio";
import type { PortfolioTheme } from "@/data/themes";
import { KineticHeading } from "./TransitionFX";
import { KERAGO_NODES } from "./three/KeragoConstellation";
import {
  AboutScene,
  ContactScene,
  ProjectsScene,
  SkillsScene,
  TimelineScene,
} from "./sections/SectionOverlay";

export function KeragoDetailPanel({
  activeNode,
  theme,
  portfolio,
  selectedProjectIndex,
  onSelectProjectIndex,
  onSelectNode,
  onOpenChat,
  onOpenStudio,
}: {
  activeNode: ConstellationNodeId | null;
  theme: PortfolioTheme;
  portfolio: PortfolioConfig;
  selectedProjectIndex: number;
  onSelectProjectIndex: (i: number) => void;
  onSelectNode: (id: ConstellationNodeId) => void;
  onOpenChat: () => void;
  onOpenStudio: () => void;
}) {
  const nodeDef = KERAGO_NODES.find((n) => n.id === activeNode) ?? null;
  const experienceAndAchievements = [
    ...portfolio.experience,
    ...portfolio.achievements,
  ];

  return (
    <AnimatePresence>
      {activeNode && nodeDef && (
        <motion.aside
          key={activeNode}
          initial={{ opacity: 0, x: 42, filter: "blur(8px)" }}
          animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, x: 42, filter: "blur(8px)" }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          aria-label={nodeDef.label}
          className="fixed inset-x-4 top-20 bottom-28 z-20 flex flex-col overflow-y-auto bg-[#050505]/70 p-4 backdrop-blur-md sm:inset-x-auto sm:top-20 sm:right-10 sm:bottom-28 sm:w-[min(92vw,440px)] sm:bg-transparent sm:p-2 sm:backdrop-blur-none"
        >
          {/* Kerago Title + Subtitle */}
          <KineticHeading
            text={nodeDef.label}
            className="text-3xl font-medium tracking-tight text-white sm:text-4xl"
          />
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="mt-1.5 text-sm text-white/60"
          >
            {activeNode === "about"
              ? `${portfolio.identity.role} · Building intelligent solutions through code.`
              : activeNode === "skills"
              ? "Verified technical stack and tools."
              : activeNode === "projects"
              ? "Systems, architectures, and repositories."
              : activeNode === "experience"
              ? "Professional roles, internships, and milestones."
              : activeNode === "education"
              ? "Academic background and certifications."
              : "Direct channels and links."}
          </motion.p>

          {/* Primary Blue Pill CTA (Screenshot 12: "Ask Ridin about him") */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenChat}
              className="rounded-full px-4 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: theme.primary }}
            >
              Ask CORTEX about {activeNode === "about" ? "Chinmay" : nodeDef.label.toLowerCase()}
            </button>

            <button
              type="button"
              onClick={onOpenStudio}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[11px] text-white/75 transition-colors hover:border-white/40 hover:text-white"
            >
              <SlidersHorizontal className="h-3 w-3" />
              <span>Edit Data</span>
            </button>

            <Link
              href={`/${activeNode}`}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-[11px] text-white/65 transition-colors hover:border-white/40 hover:text-white"
            >
              <span>Full Page</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>

          {/* Section Content */}
          <div className="mt-6 flex-1 space-y-5 pr-1">
            {activeNode === "about" && <AboutScene portfolio={portfolio} />}
            {activeNode === "skills" && (
              <SkillsScene portfolio={portfolio} onOpenStudio={onOpenStudio} />
            )}
            {activeNode === "projects" && (
              <ProjectsScene
                portfolio={portfolio}
                selectedProjectIndex={selectedProjectIndex}
                onSelectProjectIndex={onSelectProjectIndex}
                onOpenStudio={onOpenStudio}
              />
            )}
            {activeNode === "experience" && (
              <TimelineScene
                title="Experience, Internships & Achievements"
                entries={experienceAndAchievements}
                emptyHint="No fabricated work history or achievements are displayed. Add verified roles, internships, or achievements in src/data/portfolio.ts or Edit Data."
                onOpenStudio={onOpenStudio}
              />
            )}
            {activeNode === "education" && (
              <TimelineScene
                title="Education & Certifications"
                entries={portfolio.education}
                emptyHint="No fabricated degrees or institutions are displayed. Add verified academic details in src/data/portfolio.ts or Edit Data."
                onOpenStudio={onOpenStudio}
              />
            )}
            {activeNode === "contact" && (
              <ContactScene portfolio={portfolio} onOpenStudio={onOpenStudio} />
            )}
          </div>

          {/* "Wired to" Chips (Screenshot 6 & 12) */}
          <div className="mt-7 border-t border-white/10 pt-4">
            <div className="mb-2 text-[11px] text-white/45">Wired to</div>
            <div className="flex flex-wrap gap-2">
              {nodeDef.wiredTo.map((targetId) => {
                const targetDef = KERAGO_NODES.find((n) => n.id === targetId);
                if (!targetDef) return null;
                return (
                  <button
                    key={targetId}
                    type="button"
                    onClick={() => onSelectNode(targetId)}
                    className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-xs text-white/80 transition-colors hover:border-white/45 hover:text-white"
                  >
                    {targetDef.label}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
