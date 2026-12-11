export type PlaygroundTargetAction =
  | "prelude"
  | "landing"
  | "face"
  | "brain"
  | "constellation"
  | "skills"
  | "projects"
  | "about"
  | "experience"
  | "education"
  | "contact"
  | "chat";

export type PlaygroundFilter =
  | "ALL"
  | "3D & GLSL"
  | "BIOMETRIC"
  | "SYSTEMS"
  | "AI";

export interface PlaygroundStationDef {
  id: string;
  code: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  category: Exclude<PlaygroundFilter, "ALL">;
  tags: string[];
  status: string;
  action: PlaygroundTargetAction;
  routeHref?: string;
  gridSpan: string;
  kind:
    | "ferrofluid"
    | "gaze"
    | "connectome"
    | "constellation"
    | "java"
    | "gemini";
  position3D: [number, number, number];
}

export const PLAYGROUND_STATIONS: PlaygroundStationDef[] = [
  {
    id: "stn-ferro",
    code: "STN_01",
    shortLabel: "3D SCULPTURE",
    title: "Liquid Ferrofluid Sculpt",
    subtitle:
      "Interactive GLSL vertex-displacement sculpture with orbiting satellites and scroll-actuated architecture.",
    category: "3D & GLSL",
    tags: ["WEBGL2", "GLSL", "3D MODELING"],
    status: "LIVE // INTERACTIVE",
    action: "prelude",
    gridSpan: "md:col-span-7",
    kind: "ferrofluid",
    position3D: [-1.55, 0.25, 0.95],
  },
  {
    id: "stn-gaze",
    code: "STN_02",
    shortLabel: "PHOTOBOOTH FACE",
    title: "Biometric Gaze Portrait",
    subtitle:
      "32,000-particle reconstruction of Chinmay Agrawal's real photo with binocular cursor eye-tracking.",
    category: "BIOMETRIC",
    tags: ["32K PARTICLES", "EYE TRACKING", "SPRING"],
    status: "LIVE // TRACKING",
    action: "face",
    routeHref: "/face",
    gridSpan: "md:col-span-5",
    kind: "gaze",
    position3D: [-2.25, 1.05, -0.45],
  },
  {
    id: "stn-brain",
    code: "STN_03",
    shortLabel: "BRAIN CONNECTOME",
    title: "Neural Brain Connectome",
    subtitle:
      "GPU buffer-geometry morph dissolving portrait points into dual cerebral hemispheres & synaptic pulses.",
    category: "3D & GLSL",
    tags: ["MORPH SHADER", "CONNECTOME", "THREE.JS"],
    status: "LIVE // GPU MORPH",
    action: "brain",
    gridSpan: "md:col-span-4",
    kind: "connectome",
    position3D: [2.15, 0.98, -0.35],
  },
  {
    id: "stn-space",
    code: "STN_04",
    shortLabel: "360 CONSTELLATION",
    title: "360° Brain Constellation",
    subtitle:
      "Explorable deep-space universe with animated icosahedral neurons, free 360° orbit & zoom depth.",
    category: "SYSTEMS",
    tags: ["ORBIT 360°", "RAYCAST", "STARFIELD"],
    status: "LIVE // SPACE",
    action: "constellation",
    routeHref: "/space",
    gridSpan: "md:col-span-4",
    kind: "constellation",
    position3D: [2.05, -0.58, 0.72],
  },
  {
    id: "stn-java",
    code: "STN_05",
    shortLabel: "DEV TERMINAL",
    title: "Java Systems & Verified Stack",
    subtitle:
      "Strictly grounded technical profile, staged stack verification & editable portfolio studio.",
    category: "SYSTEMS",
    tags: ["JAVA", "ARCHITECTURE", "VERIFIED"],
    status: "GROUNDED // CORE",
    action: "skills",
    routeHref: "/skills",
    gridSpan: "md:col-span-4",
    kind: "java",
    position3D: [-2.05, -0.68, 0.78],
  },
  {
    id: "stn-gemini",
    code: "STN_06",
    shortLabel: "CORTEX AI",
    title: "CORTEX AI · Gemini + Voice",
    subtitle:
      "Synchronized subtitle narration & grounded CORTEX conversation engine representing Chinmay.",
    category: "AI",
    tags: ["GEMINI FREE", "VOICE ENGINE", "SUBTITLES"],
    status: "ONLINE // AI",
    action: "chat",
    gridSpan: "md:col-span-12",
    kind: "gemini",
    position3D: [0.0, 1.52, -0.75],
  },
];
