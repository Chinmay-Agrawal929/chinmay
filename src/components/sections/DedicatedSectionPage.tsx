"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Compass, Cpu } from "lucide-react";
import { CONSTELLATION_NODES, ConstellationNodeId } from "@/data/portfolio";
import { usePortfolioContext } from "@/context/PortfolioContext";
import { KineticHeading } from "@/components/TransitionFX";
import {
  AboutScene,
  ContactScene,
  ProjectsScene,
  SkillsScene,
  TimelineScene,
} from "./SectionOverlay";

const DeepSpaceBackdrop = dynamic(
  () =>
    import("@/components/three/DeepSpaceBackdrop").then((m) => ({
      default: m.DeepSpaceBackdrop,
    })),
  { ssr: false }
);

export function DedicatedSectionPage({ nodeId }: { nodeId: ConstellationNodeId }) {
  const { mounted, isMobile, theme, portfolio, setStudioOpen } =
    usePortfolioContext();
  const [selectedProjectIndex, setSelectedProjectIndex] = useState(0);
  const [scrollPercent, setScrollPercent] = useState(0);

  const scrollProgressRef = useRef(0);
  const scrollVelocityRef = useRef(0);
  const lastScrollYRef = useRef(0);

  // Track vertical page scroll to physically drive the 3D Neural Reactor Model
  useEffect(() => {
    const onScroll = () => {
      const docHeight = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const y = window.scrollY;
      const p = Math.max(0, Math.min(1, y / docHeight));
      const delta = (y - lastScrollYRef.current) * 0.04;
      lastScrollYRef.current = y;
      scrollProgressRef.current = p;
      scrollVelocityRef.current = Math.max(-4, Math.min(4, delta));
      setScrollPercent(Math.round(p * 100));
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const idx = CONSTELLATION_NODES.findIndex((n) => n.id === nodeId);
  const meta = CONSTELLATION_NODES[idx] ?? CONSTELLATION_NODES[0];
  const prev =
    CONSTELLATION_NODES[
      (idx - 1 + CONSTELLATION_NODES.length) % CONSTELLATION_NODES.length
    ];
  const next = CONSTELLATION_NODES[(idx + 1) % CONSTELLATION_NODES.length];

  const experienceAndAchievements = [
    ...portfolio.experience,
    ...portfolio.achievements,
  ];

  return (
    <main className="relative min-h-[175vh] bg-[#050505] px-6 pt-28 pb-36 sm:px-14">
      {mounted && (
        <DeepSpaceBackdrop
          theme={theme}
          isMobile={isMobile}
          showReactor={true}
          scrollProgressRef={scrollProgressRef}
          scrollVelocityRef={scrollVelocityRef}
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(5,5,5,0.84)_100%)]"
      />

      {/* Sticky Editorial Content alongside the Scroll-Driven 3D Reactor */}
      <div className="sticky top-24 z-20 mx-auto w-full max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 22, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-xl border border-white/12 bg-[#07080b]/78 p-5 backdrop-blur-md sm:p-7"
        >
          <span className="pointer-events-none absolute -top-2 -left-1.5 font-mono text-[10px] text-white/30">
            +
          </span>
          <span className="pointer-events-none absolute -right-1.5 -bottom-2 font-mono text-[10px] text-white/30">
            +
          </span>

          <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3 font-mono text-[9px] tracking-[0.24em] text-white/45 uppercase">
            <Link href="/" className="transition-colors hover:text-white">
              {"← CHINMAY // PLAYGROUND"}
            </Link>
            <span>{`MOD_${meta.code} // LIVE`}</span>
          </div>

          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <div
                className="font-mono text-[10px] tracking-[0.32em] uppercase"
                style={{ color: theme.primary }}
              >
                NODE {meta.code} · {meta.subtitle}
              </div>
              <KineticHeading
                text={meta.label}
                className="mt-2 text-3xl font-light tracking-[0.16em] text-white uppercase sm:text-4xl"
                delay={0.08}
              />
            </div>

            <Link
              href="/space"
              className="inline-flex items-center gap-2 border border-white/15 bg-[#050505]/70 px-3.5 py-2 font-mono text-[10px] tracking-[0.18em] uppercase backdrop-blur-md transition-colors hover:border-white/50 hover:text-white"
              style={{ color: theme.accent }}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>3D Space View</span>
            </Link>
          </div>

          {nodeId === "about" && <AboutScene portfolio={portfolio} />}
          {nodeId === "skills" && (
            <SkillsScene
              portfolio={portfolio}
              onOpenStudio={() => setStudioOpen(true)}
            />
          )}
          {nodeId === "projects" && (
            <ProjectsScene
              portfolio={portfolio}
              selectedProjectIndex={selectedProjectIndex}
              onSelectProjectIndex={setSelectedProjectIndex}
              onOpenStudio={() => setStudioOpen(true)}
            />
          )}
          {nodeId === "experience" && (
            <TimelineScene
              title="Experience, Internships & Achievements"
              entries={experienceAndAchievements}
              emptyHint="No fabricated work history or achievements are displayed. Add verified roles, internships, or achievements in src/data/portfolio.ts or Content Studio."
              onOpenStudio={() => setStudioOpen(true)}
            />
          )}
          {nodeId === "education" && (
            <TimelineScene
              title="Education & Certifications"
              entries={portfolio.education}
              emptyHint="No fabricated degrees or institutions are displayed. Add verified academic details in src/data/portfolio.ts or Content Studio."
              onOpenStudio={() => setStudioOpen(true)}
            />
          )}
          {nodeId === "contact" && (
            <ContactScene
              portfolio={portfolio}
              onOpenStudio={() => setStudioOpen(true)}
            />
          )}

          {/* Prev / Next Section Navigation */}
          <div className="mt-10 flex items-center justify-between border-t border-white/10 pt-5">
            <Link
              href={`/${prev.id}`}
              className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-white/60 uppercase transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{prev.label}</span>
            </Link>
            <Link
              href={`/${next.id}`}
              className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-white/60 uppercase transition-colors hover:text-white"
            >
              <span>{next.label}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Live 3D Mechanical Reactor Scroll Telemetry */}
      <div className="pointer-events-none fixed bottom-20 left-6 z-20 hidden items-center gap-3 border border-white/12 bg-[#050505]/80 px-3.5 py-2 backdrop-blur-md sm:flex">
        <Cpu className="h-3.5 w-3.5" style={{ color: theme.primary }} />
        <div className="font-mono text-[10px] tracking-[0.18em] text-white/70 uppercase">
          SCROLL TO ACTUATE 3D REACTOR ·{" "}
          <span style={{ color: theme.accent }}>{scrollPercent}%</span>
        </div>
        <div className="h-1 w-20 bg-white/10">
          <div
            className="h-full transition-all duration-100"
            style={{
              width: `${scrollPercent}%`,
              backgroundColor: theme.primary,
            }}
          />
        </div>
      </div>
    </main>
  );
}
