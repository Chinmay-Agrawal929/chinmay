"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Plus, RotateCcw, Trash2, X } from "lucide-react";
import {
  DEFAULT_PORTFOLIO_CONFIG,
  PortfolioConfig,
  SkillItem,
  TimelineEntry,
} from "@/data/portfolio";

interface PortfolioStudioDrawerProps {
  open: boolean;
  portfolio: PortfolioConfig;
  onUpdate: (next: PortfolioConfig) => void;
  onReset: () => void;
  onClose: () => void;
}

export function PortfolioStudioDrawer({
  open,
  portfolio,
  onUpdate,
  onReset,
  onClose,
}: PortfolioStudioDrawerProps) {
  const [tab, setTab] = useState<"skills" | "projects" | "timeline" | "contact">(
    "skills"
  );
  const [copiedJson, setCopiedJson] = useState(false);

  // Project form
  const [projName, setProjName] = useState("");
  const [projDesc, setProjDesc] = useState("");
  const [projProblem, setProjProblem] = useState("");
  const [projTech, setProjTech] = useState("");
  const [projGithub, setProjGithub] = useState("");
  const [projLive, setProjLive] = useState("");

  // Timeline form
  const [tlBucket, setTlBucket] = useState<"experience" | "education" | "achievements">(
    "experience"
  );
  const [tlTitle, setTlTitle] = useState("");
  const [tlOrg, setTlOrg] = useState("");
  const [tlPeriod, setTlPeriod] = useState("");
  const [tlDesc, setTlDesc] = useState("");

  // Custom skill form
  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillCat, setNewSkillCat] = useState<SkillItem["category"]>("Programming");

  const toggleSkill = (id: string) => {
    onUpdate({
      ...portfolio,
      skills: portfolio.skills.map((s) =>
        s.id === id ? { ...s, confirmed: !s.confirmed } : s
      ),
    });
  };

  const addCustomSkill = () => {
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    onUpdate({
      ...portfolio,
      skills: [
        ...portfolio.skills,
        {
          id: `custom-${Date.now()}`,
          name: trimmed,
          category: newSkillCat,
          confirmed: true,
        },
      ],
    });
    setNewSkillName("");
  };

  const addProject = () => {
    if (!projName.trim()) return;
    onUpdate({
      ...portfolio,
      projects: [
        ...portfolio.projects,
        {
          id: `proj-${Date.now()}`,
          name: projName.trim(),
          shortDescription: projDesc.trim() || "Project details",
          problemSolved: projProblem.trim() || "Engineered solution",
          technologies: projTech
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          images: [],
          githubUrl: projGithub.trim() || undefined,
          liveUrl: projLive.trim() || undefined,
        },
      ],
    });
    setProjName("");
    setProjDesc("");
    setProjProblem("");
    setProjTech("");
    setProjGithub("");
    setProjLive("");
  };

  const addTimelineEntry = () => {
    if (!tlTitle.trim() || !tlOrg.trim()) return;
    const kindMap: Record<typeof tlBucket, TimelineEntry["kind"]> = {
      experience: "experience",
      education: "education",
      achievements: "achievement",
    };
    const nextEntry: TimelineEntry = {
      id: `tl-${Date.now()}`,
      kind: kindMap[tlBucket],
      title: tlTitle.trim(),
      organization: tlOrg.trim(),
      period: tlPeriod.trim() || "Present",
      description: tlDesc.trim(),
    };
    onUpdate({
      ...portfolio,
      [tlBucket]: [...portfolio[tlBucket], nextEntry],
    });
    setTlTitle("");
    setTlOrg("");
    setTlPeriod("");
    setTlDesc("");
  };

  const exportConfig = () => {
    navigator.clipboard
      .writeText(JSON.stringify(portfolio, null, 2))
      .then(() => {
        setCopiedJson(true);
        setTimeout(() => setCopiedJson(false), 1800);
      });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
        >
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-full w-full max-w-lg flex-col border-l border-white/15 bg-[#101116] p-6 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <div className="font-mono text-[10px] tracking-[0.24em] text-[#428BFF] uppercase">
                  Portfolio Content Studio
                </div>
                <h2 className="mt-1 text-base font-medium">
                  Verify & Edit Personal Content
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close studio"
                className="rounded-full border border-white/15 p-2 text-white/60 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex gap-1.5 border-b border-white/10 pb-3">
              {(["skills", "projects", "timeline", "contact"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={`rounded-full px-3 py-1 font-mono text-[10px] tracking-[0.18em] uppercase ${
                    tab === t
                      ? "bg-[#428BFF] text-white"
                      : "bg-white/5 text-white/60 hover:text-white"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="my-4 flex-1 space-y-4 overflow-y-auto pr-1 text-xs">
              {tab === "skills" && (
                <>
                  <p className="text-white/60">
                    Toggle technologies to confirm which ones appear in your 3D Skills Constellation.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {portfolio.skills.map((skill) => (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={() => toggleSkill(skill.id)}
                        className={`rounded-full border px-3 py-1.5 transition-all ${
                          skill.confirmed
                            ? "border-[#428BFF] bg-[#428BFF]/20 text-white"
                            : "border-white/12 bg-[#050505] text-white/45 hover:text-white"
                        }`}
                      >
                        {skill.confirmed ? "✓ " : "+ "}
                        {skill.name}
                      </button>
                    ))}
                  </div>
                  <div className="mt-4 flex gap-2 border-t border-white/10 pt-4">
                    <input
                      value={newSkillName}
                      onChange={(e) => setNewSkillName(e.target.value)}
                      placeholder="Custom skill name"
                      className="flex-1 rounded-lg border border-white/15 bg-[#050505] px-3 py-2 text-white outline-none focus:border-[#428BFF]"
                    />
                    <select
                      value={newSkillCat}
                      onChange={(e) =>
                        setNewSkillCat(e.target.value as SkillItem["category"])
                      }
                      className="rounded-lg border border-white/15 bg-[#050505] px-2.5 py-2 text-white outline-none"
                    >
                      <option value="Programming">Programming</option>
                      <option value="Frontend & Desktop">Frontend &amp; Desktop</option>
                      <option value="Backend Development">Backend &amp; AI</option>
                      <option value="Database">Database</option>
                      <option value="Tools">Cloud, Hardware &amp; Tools</option>
                    </select>
                    <button
                      type="button"
                      onClick={addCustomSkill}
                      className="rounded-lg bg-[#428BFF] px-3 py-2 font-medium text-white"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </>
              )}

              {tab === "projects" && (
                <>
                  <div className="space-y-2.5 rounded-xl border border-white/10 bg-[#050505] p-3.5">
                    <input
                      value={projName}
                      onChange={(e) => setProjName(e.target.value)}
                      placeholder="Project name"
                      className="w-full rounded-lg border border-white/12 bg-[#101116] px-3 py-2 text-white outline-none focus:border-[#428BFF]"
                    />
                    <input
                      value={projDesc}
                      onChange={(e) => setProjDesc(e.target.value)}
                      placeholder="Short description"
                      className="w-full rounded-lg border border-white/12 bg-[#101116] px-3 py-2 text-white outline-none focus:border-[#428BFF]"
                    />
                    <input
                      value={projProblem}
                      onChange={(e) => setProjProblem(e.target.value)}
                      placeholder="Problem solved"
                      className="w-full rounded-lg border border-white/12 bg-[#101116] px-3 py-2 text-white outline-none focus:border-[#428BFF]"
                    />
                    <input
                      value={projTech}
                      onChange={(e) => setProjTech(e.target.value)}
                      placeholder="Technologies (comma-separated, e.g. Java, Spring Boot)"
                      className="w-full rounded-lg border border-white/12 bg-[#101116] px-3 py-2 text-white outline-none focus:border-[#428BFF]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        value={projGithub}
                        onChange={(e) => setProjGithub(e.target.value)}
                        placeholder="GitHub URL (optional)"
                        className="rounded-lg border border-white/12 bg-[#101116] px-3 py-2 text-white outline-none focus:border-[#428BFF]"
                      />
                      <input
                        value={projLive}
                        onChange={(e) => setProjLive(e.target.value)}
                        placeholder="Live Demo URL (optional)"
                        className="rounded-lg border border-white/12 bg-[#101116] px-3 py-2 text-white outline-none focus:border-[#428BFF]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={addProject}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#428BFF] px-4 py-2 font-medium text-white"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Project Node
                    </button>
                  </div>

                  {portfolio.projects.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-[#050505] px-3.5 py-2.5"
                    >
                      <div>
                        <div className="font-medium text-white">{p.name}</div>
                        <div className="text-white/50">{p.technologies.join(", ")}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdate({
                            ...portfolio,
                            projects: portfolio.projects.filter((x) => x.id !== p.id),
                          })
                        }
                        className="text-white/40 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </>
              )}

              {tab === "timeline" && (
                <>
                  <div className="space-y-2.5 rounded-xl border border-white/10 bg-[#050505] p-3.5">
                    <select
                      value={tlBucket}
                      onChange={(e) =>
                        setTlBucket(
                          e.target.value as "experience" | "education" | "achievements"
                        )
                      }
                      className="w-full rounded-lg border border-white/12 bg-[#101116] px-3 py-2 text-white outline-none"
                    >
                      <option value="experience">Experience / Internship</option>
                      <option value="education">Education</option>
                      <option value="achievements">Achievement / Certification</option>
                    </select>
                    <input
                      value={tlTitle}
                      onChange={(e) => setTlTitle(e.target.value)}
                      placeholder="Role / Degree / Achievement title"
                      className="w-full rounded-lg border border-white/12 bg-[#101116] px-3 py-2 text-white outline-none focus:border-[#428BFF]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        value={tlOrg}
                        onChange={(e) => setTlOrg(e.target.value)}
                        placeholder="Organization / Institution"
                        className="rounded-lg border border-white/12 bg-[#101116] px-3 py-2 text-white outline-none focus:border-[#428BFF]"
                      />
                      <input
                        value={tlPeriod}
                        onChange={(e) => setTlPeriod(e.target.value)}
                        placeholder="Period (e.g. 2024 - Present)"
                        className="rounded-lg border border-white/12 bg-[#101116] px-3 py-2 text-white outline-none focus:border-[#428BFF]"
                      />
                    </div>
                    <textarea
                      value={tlDesc}
                      onChange={(e) => setTlDesc(e.target.value)}
                      placeholder="Verified summary"
                      rows={2}
                      className="w-full rounded-lg border border-white/12 bg-[#101116] px-3 py-2 text-white outline-none focus:border-[#428BFF]"
                    />
                    <button
                      type="button"
                      onClick={addTimelineEntry}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#428BFF] px-4 py-2 font-medium text-white"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Entry
                    </button>
                  </div>

                  {(["experience", "education", "achievements"] as const).map((bucket) =>
                    portfolio[bucket].map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-[#050505] px-3.5 py-2.5"
                      >
                        <div>
                          <div className="font-mono text-[9px] text-[#428BFF] uppercase">
                            {bucket}
                          </div>
                          <div className="font-medium text-white">{item.title}</div>
                          <div className="text-white/50">
                            {item.organization} · {item.period}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdate({
                              ...portfolio,
                              [bucket]: portfolio[bucket].filter((x) => x.id !== item.id),
                            })
                          }
                          className="text-white/40 hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))
                  )}
                </>
              )}

              {tab === "contact" && (
                <div className="space-y-3">
                  <label className="block">
                    <span className="mb-1 block font-mono text-[10px] text-[#A8D8FF] uppercase">
                      Email Address
                    </span>
                    <input
                      type="email"
                      value={portfolio.contact.email}
                      onChange={(e) =>
                        onUpdate({
                          ...portfolio,
                          contact: { ...portfolio.contact, email: e.target.value },
                        })
                      }
                      placeholder="you@domain.com"
                      className="w-full rounded-lg border border-white/15 bg-[#050505] px-3 py-2 text-white outline-none focus:border-[#428BFF]"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block font-mono text-[10px] text-[#A8D8FF] uppercase">
                      About Statement
                    </span>
                    <textarea
                      rows={3}
                      value={portfolio.about.paragraphs[0] ?? ""}
                      onChange={(e) =>
                        onUpdate({
                          ...portfolio,
                          about: { ...portfolio.about, paragraphs: [e.target.value] },
                        })
                      }
                      className="w-full rounded-lg border border-white/15 bg-[#050505] px-3 py-2 text-white outline-none focus:border-[#428BFF]"
                    />
                  </label>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => {
                  onReset();
                  void DEFAULT_PORTFOLIO_CONFIG;
                }}
                className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-white/50 uppercase hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
              </button>
              <button
                type="button"
                onClick={exportConfig}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#428BFF]/60 bg-[#428BFF]/15 px-3.5 py-2 font-mono text-[10px] tracking-[0.16em] text-[#A8D8FF] uppercase hover:text-white"
              >
                {copiedJson ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedJson ? "Copied JSON" : "Copy Config JSON"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
