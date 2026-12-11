import type { ConstellationNodeId } from "./portfolio";

export type StoryTrackId = "intro" | "brain" | "constellation" | ConstellationNodeId;

export interface SubtitleCue {
  /** Start offset in seconds within this track */
  start: number;
  /** End offset in seconds within this track */
  end: number;
  text: string;
}

export interface StoryTrack {
  id: StoryTrackId;
  label: string;
  fullNarration: string;
  cues: SubtitleCue[];
}

export const STORY_TRACKS: Record<StoryTrackId, StoryTrack> = {
  intro: {
    id: "intro",
    label: "Encounter",
    fullNarration:
      "Out of stillness, signal forms. I'm Chinmay Agrawal, a Java Developer building intelligent solutions through code. Move across the canvas, follow the gaze, and step inside my digital mind.",
    cues: [
      { start: 0.4, end: 3.4, text: "Out of stillness, signal forms." },
      {
        start: 3.5,
        end: 8.2,
        text: "I'm Chinmay Agrawal — a Java Developer building intelligent solutions through code.",
      },
      {
        start: 8.3,
        end: 13.0,
        text: "Move across the canvas. Follow the gaze. Let's step inside the mind.",
      },
    ],
  },
  brain: {
    id: "brain",
    label: "Neural Architecture",
    fullNarration:
      "Form dissolves into pure structure. Every pathway represents logic, scalable architecture, and clean Java systems.",
    cues: [
      { start: 0.2, end: 3.8, text: "Form dissolves into pure structure." },
      {
        start: 3.9,
        end: 8.5,
        text: "Every pathway represents logic, scalable architecture, and clean Java systems.",
      },
    ],
  },
  constellation: {
    id: "constellation",
    label: "Constellation",
    fullNarration:
      "Welcome to the constellation. Explore any node in space, or speak directly with my digital counterpart.",
    cues: [
      {
        start: 0.2,
        end: 4.0,
        text: "Welcome to the constellation.",
      },
      {
        start: 4.1,
        end: 8.5,
        text: "Explore any node in space, or ask CORTEX directly.",
      },
    ],
  },
  about: {
    id: "about",
    label: "About",
    fullNarration:
      "Hello, I'm Chinmay Agrawal. A Java Developer passionate about building efficient, scalable, and meaningful software solutions.",
    cues: [
      {
        start: 0.0,
        end: 3.2,
        text: "Hello, I'm Chinmay Agrawal.",
      },
      {
        start: 3.3,
        end: 8.0,
        text: "A Java Developer passionate about building efficient, scalable, and meaningful software solutions.",
      },
    ],
  },
  skills: {
    id: "skills",
    label: "Skills",
    fullNarration:
      "This node maps verified engineering capabilities, centered on Java and extensible as additional technologies are confirmed.",
    cues: [
      {
        start: 0.0,
        end: 4.5,
        text: "Verified engineering capabilities, anchored in Java.",
      },
      {
        start: 4.6,
        end: 8.5,
        text: "Suggested technologies remain unconfirmed until explicitly verified.",
      },
    ],
  },
  projects: {
    id: "projects",
    label: "Projects",
    fullNarration:
      "Explore verified repositories and systems built with purpose. Every project spawns its own interactive orbital node.",
    cues: [
      {
        start: 0.0,
        end: 4.2,
        text: "Explore verified repositories and systems built with purpose.",
      },
      {
        start: 4.3,
        end: 8.0,
        text: "Connect directly to GitHub or add verified case studies.",
      },
    ],
  },
  experience: {
    id: "experience",
    label: "Experience",
    fullNarration:
      "Professional experience, internships, and milestones are strictly grounded in verified entries.",
    cues: [
      {
        start: 0.0,
        end: 5.5,
        text: "Professional experience and milestones — strictly grounded in verified entries.",
      },
    ],
  },
  education: {
    id: "education",
    label: "Education",
    fullNarration:
      "Academic foundation, core computer science principles, and verified credentials.",
    cues: [
      {
        start: 0.0,
        end: 5.0,
        text: "Academic foundation and verified credentials.",
      },
    ],
  },
  contact: {
    id: "contact",
    label: "Contact",
    fullNarration:
      "Let's build something meaningful. Reach out via GitHub, LinkedIn, or direct email.",
    cues: [
      {
        start: 0.0,
        end: 3.5,
        text: "Let's build something meaningful.",
      },
      {
        start: 3.6,
        end: 7.0,
        text: "Connect via GitHub, LinkedIn, or direct email.",
      },
    ],
  },
};
