"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  LayoutGrid,
  List,
  Mail,
  SlidersHorizontal,
} from "lucide-react";
import {
  CONSTELLATION_NODES,
  ConstellationNodeId,
  PortfolioConfig,
  SKILL_CATEGORIES,
  TimelineEntry,
} from "@/data/portfolio";
import { MagneticButton } from "../MagneticButton";

function GitHubIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

function LinkedInIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
    </svg>
  );
}

interface SectionOverlayProps {
  activeNode: ConstellationNodeId | null;
  portfolio: PortfolioConfig;
  selectedProjectIndex: number;
  onSelectProjectIndex: (i: number) => void;
  onClose: () => void;
  onSelectNode: (id: ConstellationNodeId) => void;
  onOpenStudio: () => void;
}

export function AboutScene({ portfolio }: { portfolio: PortfolioConfig }) {
  return (
    <div className="space-y-6">
      <motion.h2
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="text-2xl leading-snug font-light tracking-tight text-white sm:text-3xl"
      >
        {portfolio.about.headline}
      </motion.h2>

      <div className="space-y-4">
        {portfolio.about.paragraphs.map((p, idx) => (
          <motion.p
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 * (idx + 1) }}
            className="text-sm leading-relaxed text-[#A8D8FF]/85 sm:text-base"
          >
            {p}
          </motion.p>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-2.5 border-t border-white/10 pt-5 sm:grid-cols-2">
        {portfolio.about.focusAreas.map((area, i) => (
          <motion.div
            key={area}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.14 + i * 0.05 }}
            className="relative border border-white/12 bg-[#07080b]/80 p-3.5"
          >
            <span className="pointer-events-none absolute -top-1.5 -left-1 font-mono text-[9px] text-white/30">
              +
            </span>
            <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.24em] text-[#428BFF] uppercase">
              <span>AREA_0{i + 1}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#428BFF]" />
            </div>
            <div className="mt-2 text-xs font-medium tracking-wide text-white/90">
              {area}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="flex flex-wrap gap-4 border-t border-white/10 pt-5">
        <MagneticButton
          href={portfolio.contact.github}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 border-b border-white/25 pb-1 text-xs text-white transition-colors hover:border-[#428BFF] hover:text-[#A8D8FF]"
        >
          <GitHubIcon className="h-3.5 w-3.5 text-[#A8D8FF]" />
          <span>GitHub</span>
          <ExternalLink className="h-3 w-3 opacity-50" />
        </MagneticButton>
        <MagneticButton
          href={portfolio.contact.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 border-b border-white/25 pb-1 text-xs text-white transition-colors hover:border-[#428BFF] hover:text-[#A8D8FF]"
        >
          <LinkedInIcon className="h-3.5 w-3.5 text-[#A8D8FF]" />
          <span>LinkedIn</span>
          <ExternalLink className="h-3 w-3 opacity-50" />
        </MagneticButton>
      </div>
    </div>
  );
}

export function SkillsScene({
  portfolio,
  onOpenStudio,
}: {
  portfolio: PortfolioConfig;
  onOpenStudio: () => void;
}) {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const confirmed = portfolio.skills.filter((s) => s.confirmed);
  const pendingCount = portfolio.skills.filter((s) => !s.confirmed).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xs text-xs leading-relaxed text-[#A8D8FF]/80 sm:text-sm">
          Confirmed technical nodes active in the 3D skills orbit.
        </p>

        <div className="inline-flex items-center border border-white/15 bg-black/60 p-0.5 font-mono text-[9px] tracking-[0.18em] uppercase">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`inline-flex items-center gap-1 px-2.5 py-1 transition-colors ${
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
            onClick={() => setViewMode("list")}
            className={`inline-flex items-center gap-1 px-2.5 py-1 transition-colors ${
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

      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SKILL_CATEGORIES.map((category, idx) => {
            const items = confirmed.filter((s) => s.category === category);
            return (
              <div
                key={category}
                className="relative border border-white/12 bg-[#07080b]/82 p-4"
              >
                <span className="pointer-events-none absolute -top-1.5 -left-1 font-mono text-[9px] text-white/30">
                  +
                </span>
                <div className="mb-3 flex items-center justify-between font-mono text-[9px] tracking-[0.22em] uppercase">
                  <span className="text-[#428BFF]">
                    {`STK_0${idx + 1} // ${category}`}
                  </span>
                  <span className="text-white/40">{items.length} ACTIVE</span>
                </div>

                {items.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {items.map((skill) => (
                      <span
                        key={skill.id}
                        className="inline-flex items-center gap-1.5 border border-[#428BFF]/40 bg-[#428BFF]/10 px-2.5 py-1 font-mono text-[11px] text-white"
                      >
                        <span className="h-1 w-1 rounded-full bg-[#A8D8FF]" />
                        {skill.name}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="font-mono text-[10px] text-white/35">
                    Pending confirmation in src/data/portfolio.ts
                  </p>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="divide-y divide-white/10 border border-white/12 bg-[#07080b]/82">
          {SKILL_CATEGORIES.map((category, idx) => {
            const items = confirmed.filter((s) => s.category === category);
            return (
              <div
                key={category}
                className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-[#428BFF]">
                    0{idx + 1}
                  </span>
                  <span className="font-mono text-xs tracking-wider text-white uppercase">
                    {category}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {items.length > 0 ? (
                    items.map((skill) => (
                      <span
                        key={skill.id}
                        className="border border-white/15 px-2 py-0.5 font-mono text-[10px] text-[#A8D8FF]"
                      >
                        {skill.name}
                      </span>
                    ))
                  ) : (
                    <span className="font-mono text-[10px] text-white/35">
                      STAGED
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {pendingCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-xs text-white/55">
            {pendingCount} suggested skills ready for confirmation.
          </div>
          <button
            type="button"
            onClick={onOpenStudio}
            className="inline-flex items-center gap-1.5 border border-[#428BFF]/50 px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-[#A8D8FF] uppercase transition-colors hover:bg-[#428BFF]/15 hover:text-white"
          >
            <SlidersHorizontal className="h-3 w-3 text-[#428BFF]" />
            Confirm Skills
          </button>
        </div>
      )}
    </div>
  );
}

export function ProjectsScene({
  portfolio,
  selectedProjectIndex,
  onSelectProjectIndex,
  onOpenStudio,
}: {
  portfolio: PortfolioConfig;
  selectedProjectIndex: number;
  onSelectProjectIndex: (i: number) => void;
  onOpenStudio: () => void;
}) {
  const projects = portfolio.projects;
  const current = projects[selectedProjectIndex] ?? projects[0];

  if (projects.length === 0) {
    return (
      <div className="space-y-5 border-t border-white/10 pt-5">
        <div className="font-mono text-[10px] tracking-[0.24em] text-[#428BFF] uppercase">
          Verified Repository Index
        </div>
        <h3 className="text-lg font-light text-white">
          Awaiting Verified Project Entries
        </h3>
        <p className="text-sm leading-relaxed text-white/65">
          No fabricated projects are displayed. Add verified repositories, problems solved, screenshots, and demo links in{" "}
          <code className="text-[#A8D8FF]">src/data/portfolio.ts</code> or via Content Studio to spawn interactive 3D project nodes.
        </p>
        <div className="flex flex-wrap gap-4 pt-2">
          <MagneticButton
            href={portfolio.contact.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-[#428BFF]/55 bg-[#428BFF]/12 px-4 py-2 text-xs text-white transition-colors hover:bg-[#428BFF]/25"
          >
            <GitHubIcon className="h-3.5 w-3.5" />
            <span>GitHub Profile</span>
            <ExternalLink className="h-3 w-3 opacity-60" />
          </MagneticButton>
          <button
            type="button"
            onClick={onOpenStudio}
            className="inline-flex items-center gap-1.5 border border-white/15 px-4 py-2 text-xs text-[#A8D8FF] transition-colors hover:border-[#428BFF]/60 hover:text-white"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Add Project
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {projects.map((proj, idx) => (
          <button
            key={proj.id}
            type="button"
            onClick={() => onSelectProjectIndex(idx)}
            className={`border px-3 py-1 font-mono text-[10px] tracking-[0.16em] uppercase transition-all ${
              idx === selectedProjectIndex
                ? "border-[#428BFF] bg-[#428BFF]/20 text-white"
                : "border-white/12 text-white/55 hover:text-white"
            }`}
          >
            0{idx + 1} · {proj.name}
          </button>
        ))}
      </div>

      {current && (
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4 border-t border-white/10 pt-5"
        >
          <div>
            <h3 className="text-xl font-light text-white">{current.name}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#A8D8FF]/85">
              {current.shortDescription}
            </p>
          </div>

          <div className="border-l border-[#428BFF]/60 pl-3.5">
            <div className="font-mono text-[9px] tracking-[0.22em] text-[#428BFF] uppercase">
              Problem Solved
            </div>
            <p className="mt-1 text-xs leading-relaxed text-white/80">
              {current.problemSolved}
            </p>
          </div>

          {current.technologies.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {current.technologies.map((tech) => (
                <span
                  key={tech}
                  className="border border-[#428BFF]/35 px-2.5 py-1 font-mono text-[10px] text-[#A8D8FF]"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}

          {current.images.length > 0 && (
            <div className="grid grid-cols-2 gap-2">
              {current.images.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={src}
                  alt={`${current.name} preview ${i + 1}`}
                  className="h-28 w-full border border-white/10 object-cover"
                />
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-4 pt-2">
            {current.githubUrl && (
              <MagneticButton
                href={current.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border-b border-white/25 pb-1 text-xs text-white hover:border-[#428BFF]"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                <span>Repository</span>
              </MagneticButton>
            )}
            {current.liveUrl && (
              <MagneticButton
                href={current.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border-b border-[#428BFF] pb-1 text-xs text-[#A8D8FF] hover:text-white"
              >
                <span>Live Demo</span>
                <ExternalLink className="h-3 w-3" />
              </MagneticButton>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}

export function TimelineScene({
  title,
  entries,
  emptyHint,
  onOpenStudio,
}: {
  title: string;
  entries: TimelineEntry[];
  emptyHint: string;
  onOpenStudio: () => void;
}) {
  if (entries.length === 0) {
    return (
      <div className="border-t border-white/10 pt-5">
        <div className="font-mono text-[10px] tracking-[0.24em] text-[#428BFF] uppercase">
          {title}
        </div>
        <p className="mt-2.5 text-sm leading-relaxed text-white/65">{emptyHint}</p>
        <button
          type="button"
          onClick={onOpenStudio}
          className="mt-4 inline-flex items-center gap-1.5 border border-[#428BFF]/40 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] text-[#A8D8FF] uppercase transition-colors hover:bg-[#428BFF]/15 hover:text-white"
        >
          <SlidersHorizontal className="h-3 w-3" />
          Add Verified Entry
        </button>
      </div>
    );
  }

  return (
    <div className="relative space-y-5 border-t border-white/10 pt-5 pl-5 before:absolute before:top-7 before:bottom-2 before:left-1.5 before:w-px before:bg-gradient-to-b before:from-[#428BFF] before:via-[#A8D8FF]/40 before:to-transparent">
      {entries.map((entry, idx) => (
        <motion.div
          key={entry.id}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: idx * 0.06 }}
          className="relative pb-2"
        >
          <span className="absolute top-1.5 -left-[18px] h-2 w-2 rounded-full bg-[#428BFF] shadow-[0_0_10px_#428BFF]" />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#428BFF] uppercase">
              {entry.kind}
            </span>
            <span className="font-mono text-[10px] text-white/45">{entry.period}</span>
          </div>
          <h3 className="mt-1 text-base font-medium text-white">{entry.title}</h3>
          <div className="text-xs text-[#A8D8FF]/80">
            {entry.organization}
            {entry.location ? ` · ${entry.location}` : ""}
          </div>
          {entry.description && (
            <p className="mt-2 text-xs leading-relaxed text-white/70">
              {entry.description}
            </p>
          )}
          {entry.credentialUrl && (
            <a
              href={entry.credentialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 font-mono text-[10px] text-[#A8D8FF] hover:text-white"
            >
              <span>View Credential</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </motion.div>
      ))}
    </div>
  );
}

export function ContactScene({
  portfolio,
  onOpenStudio,
}: {
  portfolio: PortfolioConfig;
  onOpenStudio: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const copyEmail = () => {
    if (!portfolio.contact.email) return;
    navigator.clipboard.writeText(portfolio.contact.email).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-light tracking-[0.06em] text-white sm:text-3xl">
          {portfolio.contact.headline}
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[#A8D8FF]/80">
          {portfolio.contact.subtext}
        </p>
      </div>

      <div className="space-y-4 border-t border-white/10 pt-5">
        {portfolio.contact.email ? (
          <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
            <a
              href={`mailto:${portfolio.contact.email}`}
              className="inline-flex items-center gap-2.5 text-sm text-white hover:text-[#A8D8FF]"
            >
              <Mail className="h-4 w-4 text-[#428BFF]" />
              <span>{portfolio.contact.email}</span>
            </a>
            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.16em] text-[#A8D8FF] uppercase hover:text-white"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2.5 text-xs text-white/55">
              <Mail className="h-4 w-4 text-[#428BFF]" />
              <span>Email not configured yet</span>
            </div>
            <button
              type="button"
              onClick={onOpenStudio}
              className="font-mono text-[10px] tracking-[0.16em] text-[#A8D8FF] uppercase hover:text-white"
            >
              Set Email
            </button>
          </div>
        )}

        <div className="flex flex-col gap-3">
          <MagneticButton
            href={portfolio.contact.github}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-between border border-white/15 px-4 py-3 text-sm text-white transition-all hover:border-[#428BFF] hover:bg-[#428BFF]/10"
          >
            <span className="inline-flex items-center gap-2.5">
              <GitHubIcon className="h-4 w-4 text-[#A8D8FF]" />
              <span>GitHub · Chinmay-Agrawal929</span>
            </span>
            <ExternalLink className="h-3.5 w-3.5 text-white/50" />
          </MagneticButton>

          <MagneticButton
            href={portfolio.contact.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-between border border-white/15 px-4 py-3 text-sm text-white transition-all hover:border-[#428BFF] hover:bg-[#428BFF]/10"
          >
            <span className="inline-flex items-center gap-2.5">
              <LinkedInIcon className="h-4 w-4 text-[#A8D8FF]" />
              <span>LinkedIn · chinmay-agrawal-ca700</span>
            </span>
            <ExternalLink className="h-3.5 w-3.5 text-white/50" />
          </MagneticButton>
        </div>

        {portfolio.contact.otherLinks.map((link) => (
          <MagneticButton
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-between border border-white/12 px-4 py-2.5 text-xs text-white hover:border-[#428BFF]"
          >
            <span>{link.label}</span>
            <ExternalLink className="h-3.5 w-3.5 text-white/50" />
          </MagneticButton>
        ))}
      </div>
    </div>
  );
}

export function SectionOverlay({
  activeNode,
  portfolio,
  selectedProjectIndex,
  onSelectProjectIndex,
  onClose,
  onSelectNode,
  onOpenStudio,
}: SectionOverlayProps) {
  const nodeIndex = CONSTELLATION_NODES.findIndex((n) => n.id === activeNode);
  const nodeMeta = nodeIndex >= 0 ? CONSTELLATION_NODES[nodeIndex] : null;
  const prevNode =
    nodeIndex >= 0
      ? CONSTELLATION_NODES[
          (nodeIndex - 1 + CONSTELLATION_NODES.length) % CONSTELLATION_NODES.length
        ]
      : null;
  const nextNode =
    nodeIndex >= 0
      ? CONSTELLATION_NODES[(nodeIndex + 1) % CONSTELLATION_NODES.length]
      : null;

  const experienceAndAchievements = [
    ...portfolio.experience,
    ...portfolio.achievements,
  ];

  return (
    <AnimatePresence>
      {activeNode && nodeMeta && (
        <motion.aside
          key={activeNode}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 40 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          aria-label={nodeMeta.label}
          className="fixed inset-x-4 top-16 bottom-24 z-20 flex flex-col justify-between overflow-hidden border-l border-white/15 bg-[#050505]/82 p-6 backdrop-blur-xl sm:inset-x-auto sm:top-20 sm:right-8 sm:bottom-24 sm:w-[min(92vw,490px)] sm:p-8"
        >
          {/* Minimal Header */}
          <div className="flex items-center justify-between pb-4">
            <div>
              <div
                className="font-mono text-[10px] tracking-[0.28em] uppercase"
                style={{ color: "var(--theme-primary, #428BFF)" }}
              >
                {nodeMeta.code} · {nodeMeta.subtitle}
              </div>
              <h1 className="mt-1 text-xl font-light tracking-[0.16em] text-white uppercase sm:text-2xl">
                {nodeMeta.label}
              </h1>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors hover:border-white/50 hover:text-white"
              style={{ color: "var(--theme-accent, #A8D8FF)" }}
            >
              <ArrowLeft className="h-3 w-3" />
              <span>Return</span>
            </button>
          </div>

          {/* Content */}
          <div className="my-2 flex-1 overflow-y-auto pr-2">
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
                emptyHint="No fabricated work history or achievements are displayed. Add verified roles, internships, or achievements in src/data/portfolio.ts or Content Studio."
                onOpenStudio={onOpenStudio}
              />
            )}
            {activeNode === "education" && (
              <TimelineScene
                title="Education & Certifications"
                entries={portfolio.education}
                emptyHint="No fabricated degrees or institutions are displayed. Add verified academic details in src/data/portfolio.ts or Content Studio."
                onOpenStudio={onOpenStudio}
              />
            )}
            {activeNode === "contact" && (
              <ContactScene portfolio={portfolio} onOpenStudio={onOpenStudio} />
            )}
          </div>

          {/* Node Traversal */}
          <div className="flex items-center justify-between border-t border-white/10 pt-4">
            {prevNode ? (
              <button
                type="button"
                onClick={() => onSelectNode(prevNode.id)}
                className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] text-white/55 uppercase transition-colors hover:text-[#A8D8FF]"
              >
                <ArrowLeft className="h-3 w-3" />
                <span>{prevNode.label}</span>
              </button>
            ) : (
              <span />
            )}
            {nextNode && (
              <button
                type="button"
                onClick={() => onSelectNode(nextNode.id)}
                className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] text-white/55 uppercase transition-colors hover:text-[#A8D8FF]"
              >
                <span>{nextNode.label}</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
