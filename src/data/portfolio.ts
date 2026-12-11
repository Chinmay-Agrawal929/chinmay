export type ConstellationNodeId =
  | "about"
  | "skills"
  | "projects"
  | "experience"
  | "education"
  | "contact";

export type SkillCategory =
  | "Programming"
  | "Frontend & Desktop"
  | "Backend Development"
  | "Database"
  | "Tools";

export const SKILL_CATEGORIES: SkillCategory[] = [
  "Programming",
  "Frontend & Desktop",
  "Backend Development",
  "Database",
  "Tools",
];

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  confirmed: boolean;
  summary?: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  shortDescription: string;
  problemSolved: string;
  technologies: string[];
  images: string[];
  githubUrl?: string;
  liveUrl?: string;
}

export interface TimelineEntry {
  id: string;
  kind: "experience" | "internship" | "education" | "certification" | "achievement";
  title: string;
  organization: string;
  period: string;
  location?: string;
  description: string;
  highlights?: string[];
  credentialUrl?: string;
}

export interface SocialLink {
  id: string;
  label: string;
  url: string;
}

export interface PortfolioConfig {
  identity: {
    name: string;
    role: string;
    tagline: string;
    portraitPath: string;
  };
  /** Optional paths to Chinmay's real recorded audio clips (e.g. "/audio/intro.mp3").
   * If omitted, the storytelling system transparently uses browser Text-to-Speech. */
  voiceRecordings?: Partial<
    Record<"intro" | "brain" | "constellation" | ConstellationNodeId, string>
  >;
  about: {
    headline: string;
    paragraphs: string[];
    focusAreas: string[];
  };
  skills: SkillItem[];
  projects: ProjectItem[];
  experience: TimelineEntry[];
  education: TimelineEntry[];
  achievements: TimelineEntry[];
  contact: {
    headline: string;
    subtext: string;
    email: string;
    github: string;
    linkedin: string;
    otherLinks: SocialLink[];
  };
}

/**
 * Editable portfolio data configuration grounded in Chinmay Agrawal's verified
 * Resume PDF, LinkedIn Profile PDF, and public GitHub repositories.
 */
export const DEFAULT_PORTFOLIO_CONFIG: PortfolioConfig = {
  identity: {
    name: "CHINMAY AGRAWAL",
    role: "JAVA DEVELOPER · FULL-STACK & LOCAL AI",
    tagline: "Building intelligent solutions through code.",
    portraitPath: "/images/chinmay-portrait.jpg",
  },
  about: {
    headline: "Hello, I'm Chinmay Agrawal.",
    paragraphs: [
      "A Java Developer and B.Tech Computer Science & Engineering student at Vellore Institute of Technology (VIT), Chennai, focused on Full-Stack, Cloud, and Local AI development.",
      "With a strong core in Java, Python, C, and C++ (including an 87+ day Java & DSA streak on LeetCode), I build full-stack web & desktop software, offline Apple Metal LLM tooling, ESP32 IoT systems, and cloud-native workflows.",
    ],
    focusAreas: [
      "Java & DSA Systems",
      "Full-Stack Web & Electron",
      "Local LLM & Gemini AI",
      "Google Cloud & IoT",
    ],
  },
  skills: [
    // Programming
    {
      id: "java",
      name: "Java",
      category: "Programming",
      confirmed: true,
      summary: "Primary language; 87+ day LeetCode DSA streak across Collections, Generics, and core algorithms.",
    },
    {
      id: "python",
      name: "Python",
      category: "Programming",
      confirmed: true,
      summary: "Local LLM pipelines (Apple Metal), scientific utilities, and security architecture prototypes.",
    },
    {
      id: "c",
      name: "C",
      category: "Programming",
      confirmed: true,
    },
    {
      id: "cpp",
      name: "C++",
      category: "Programming",
      confirmed: true,
      summary: "Systems programming and Embedded C++ for ESP32 hardware sensors.",
    },
    {
      id: "javascript",
      name: "JavaScript",
      category: "Programming",
      confirmed: true,
    },
    {
      id: "typescript",
      name: "TypeScript",
      category: "Programming",
      confirmed: true,
    },
    {
      id: "kotlin",
      name: "Kotlin",
      category: "Programming",
      confirmed: true,
      summary: "Used in open-source Scientific Calculator repository on GitHub.",
    },
    {
      id: "html5",
      name: "HTML5",
      category: "Programming",
      confirmed: true,
    },
    {
      id: "css3",
      name: "CSS3",
      category: "Programming",
      confirmed: true,
    },
    // Frontend & Desktop
    {
      id: "react",
      name: "React",
      category: "Frontend & Desktop",
      confirmed: true,
    },
    {
      id: "nextjs",
      name: "Next.js",
      category: "Frontend & Desktop",
      confirmed: true,
    },
    {
      id: "vite",
      name: "Vite",
      category: "Frontend & Desktop",
      confirmed: true,
    },
    {
      id: "tailwind",
      name: "Tailwind CSS",
      category: "Frontend & Desktop",
      confirmed: true,
    },
    {
      id: "electron",
      name: "Electron",
      category: "Frontend & Desktop",
      confirmed: true,
    },
    {
      id: "capacitor",
      name: "Capacitor",
      category: "Frontend & Desktop",
      confirmed: true,
    },
    // Backend Development & Local AI
    {
      id: "nodejs",
      name: "Node.js",
      category: "Backend Development",
      confirmed: true,
    },
    {
      id: "express",
      name: "Express",
      category: "Backend Development",
      confirmed: true,
    },
    {
      id: "gemini-api",
      name: "Gemini API & Vertex AI Gemini API",
      category: "Backend Development",
      confirmed: true,
    },
    {
      id: "llama-cpp",
      name: "llama-cpp-python (Apple Metal)",
      category: "Backend Development",
      confirmed: true,
    },
    {
      id: "mlx-lm",
      name: "mlx-lm (QLoRA)",
      category: "Backend Development",
      confirmed: true,
    },
    // Database
    {
      id: "mysql",
      name: "MySQL",
      category: "Database",
      confirmed: true,
    },
    {
      id: "firebase",
      name: "Firebase",
      category: "Database",
      confirmed: true,
    },
    {
      id: "supabase",
      name: "Supabase",
      category: "Database",
      confirmed: true,
    },
    // Cloud, Hardware & Tools
    {
      id: "gcp",
      name: "Google Cloud (IAM, Kubernetes, Cloud Run, Spanner, API Gateway, LookML, VPC)",
      category: "Tools",
      confirmed: true,
    },
    {
      id: "docker",
      name: "Docker",
      category: "Tools",
      confirmed: true,
    },
    {
      id: "git",
      name: "Git",
      category: "Tools",
      confirmed: true,
    },
    {
      id: "github",
      name: "GitHub",
      category: "Tools",
      confirmed: true,
    },
    {
      id: "maven",
      name: "Maven",
      category: "Tools",
      confirmed: true,
    },
    {
      id: "gradle",
      name: "Gradle",
      category: "Tools",
      confirmed: true,
    },
    {
      id: "linux",
      name: "Linux",
      category: "Tools",
      confirmed: true,
    },
    {
      id: "esp32-iot",
      name: "ESP32 & IoT Sensors (GPS, LDR, Fall Detection)",
      category: "Tools",
      confirmed: true,
    },
    {
      id: "ltspice",
      name: "LTSpice",
      category: "Tools",
      confirmed: true,
    },
    {
      id: "matlab",
      name: "MATLAB",
      category: "Tools",
      confirmed: true,
    },
  ],
  projects: [
    {
      id: "v-link",
      name: "V-Link — VIT Chennai Campus Networking Platform",
      shortDescription:
        "Campus-exclusive networking and collaboration platform connecting VIT Chennai students via verified onboarding, an infinite collaboration feed, AI-assisted peer discovery, and a responsive glassmorphic interface.",
      problemSolved:
        "Bridges fragmented student discovery across VIT Chennai so developers and builders can find verified campus teammates quickly.",
      technologies: ["React", "TypeScript", "Tailwind CSS", "Node.js"],
      images: [],
      githubUrl: "https://github.com/Chinmay-Agrawal929/V-link",
    },
    {
      id: "jarvis-os",
      name: "JARVIS OS — Privacy-First Offline AI Terminal Shell",
      shortDescription:
        "Self-hosted AI command-line shell running Qwen3-14B (GGUF) natively on Apple Metal with zero cloud APIs or external daemons, paired with an mlx-lm QLoRA pipeline fine-tuning Qwen2.5-Coder-7B.",
      problemSolved:
        "Provides private, zero-latency offline code & terminal assistance on Apple Silicon without relying on remote cloud APIs.",
      technologies: ["Python", "llama-cpp-python", "Apple Metal", "mlx-lm (QLoRA)"],
      images: [],
    },
    {
      id: "learn-tracker",
      name: "Interactive Learning Path Tracker — Microsoft Learn AI Companion",
      shortDescription:
        "Cross-platform desktop and web application converting Microsoft Learn study paths into visual progress dashboards with Gemini API integration for targeted concept remediation.",
      problemSolved:
        "Transforms static certification checklists into adaptive progress maps with AI-guided concept explanations.",
      technologies: ["React", "Vite", "Tailwind CSS", "Express", "Electron", "Gemini API"],
      images: [],
      githubUrl: "https://github.com/Chinmay-Agrawal929/Microsoft-Learn-Tracker",
    },
    {
      id: "safestep",
      name: "SafeStep — Assistive Smart Cane for Elderly Safety",
      shortDescription:
        "Hardware-software system built with a 5-member CSE/ECE/Mechatronics team at VIT Chennai. Owned backend architecture, live caregiver dashboard, and browser simulation paired with ESP32 fall-detection SOS, GPS, step counts, and LDR night glow.",
      problemSolved:
        "Delivers real-time fall-detection SOS alerts, location tracking, and low-light safety for elderly mobility.",
      technologies: ["ESP32", "Embedded C++", "JavaScript", "IoT Sensors"],
      images: [],
      githubUrl: "https://github.com/Chinmay-Agrawal929/SafeStep",
    },
    {
      id: "q-scin",
      name: "Q-SCIN — Quantum-Secured Climate Intelligence Network",
      shortDescription:
        "Systems architecture concept pairing quantum-inspired key exchange with encrypted node routing to safeguard distributed environmental telemetry.",
      problemSolved:
        "Designed a tamper-resilient routing and key-exchange model for protecting distributed environmental sensor data.",
      technologies: ["Network Security", "Distributed Systems", "Python"],
      images: [],
    },
    {
      id: "java-dsa-calc",
      name: "Java Engineering Suite & Scientific Calculators",
      shortDescription:
        "Open-source utilities and DSA repositories combining public Java Data Structures & Algorithms implementations, Maven/Gradle build setups, Git workflows, and Python/Kotlin scientific calculators.",
      problemSolved:
        "Establishes clean build tooling, modular Java DSA patterns, and open-source calculation utilities.",
      technologies: ["Java", "Python", "Kotlin", "Maven", "Gradle", "Git"],
      images: [],
      githubUrl: "https://github.com/Chinmay-Agrawal929/python-scientific-calculator",
    },
    {
      id: "qubits-exp",
      name: "Qubits_EXP — 3D N-Qubit Bloch Sphere Simulator",
      shortDescription:
        "Interactive browser-based N-qubit Bloch sphere simulator supporting quantum gates, Bell, GHZ, and W state loading, and real-time 3D entanglement visualization.",
      problemSolved:
        "Visualizes multi-qubit superposition and entanglement states interactively in 3D without installing external simulators.",
      technologies: ["HTML5", "JavaScript", "3D Simulation"],
      images: [],
      githubUrl: "https://github.com/Chinmay-Agrawal929/Qubits_EXP",
    },
  ],
  experience: [
    {
      id: "arcade-facilitator",
      kind: "experience",
      title: "Google Cloud Arcade Facilitator Program · Cloud & AI Builder",
      organization: "Google Skills",
      period: "Jul – Dec 2026",
      description:
        "Built and deployed cloud-native AI agent workflows for the Arcade Build-a-thon while completing hands-on labs across Cloud Run, IAM, VPC Networking, Docker, AppSheet, and LookML.",
    },
    {
      id: "gdg-vit-chennai",
      kind: "experience",
      title: "Student Developer & Prototype Builder",
      organization: "GDG VIT Chennai & Community Hackathons",
      period: "Jul 2026 – Present",
      location: "Chennai, India",
      description:
        "Collaborated in rapid buildathons and workshops—including BUILD WITH GEMMA AI Buildathon, Paytm AI Agents Workshop, Build with AI (Code for Communities), and Hacktoberfest Hack Day Chennai—shipping working AI and full-stack demos under tight deadlines.",
    },
  ],
  education: [
    {
      id: "vit-chennai",
      kind: "education",
      title: "B.Tech Computer Science & Engineering (Core)",
      organization: "Vellore Institute of Technology (VIT), Chennai",
      period: "Jul 2026 – Jun 2030",
      location: "Chennai, Tamil Nadu, India",
      description:
        "First-year B.Tech CSE student focused on Java, Data Structures & Algorithms, full-stack systems, cloud infrastructure, and applied AI.",
    },
    {
      id: "vidhyanjali-kota",
      kind: "education",
      title: "CBSE Class XII (Senior School Certificate)",
      organization: "Vidhyanjali Academy",
      period: "May 2026",
      location: "Kota, India",
      description: "Completed Senior Secondary School Certificate (CBSE Class XII).",
    },
    {
      id: "sanskar-bargarh",
      kind: "education",
      title: "Secondary Education",
      organization: "Sanskar International School",
      period: "Mar 2019 – Feb 2024",
      location: "Bargarh, India",
      description: "Foundational schooling documented on LinkedIn.",
    },
    {
      id: "credly-gcp-ai-certs",
      kind: "certification",
      title: "29 Verified Credly Skill Badges — Cloud, Vertex AI, Kubernetes & APIs",
      organization: "Google Cloud · Coursera · IBM SkillsBuild",
      period: "May – Nov 2026",
      description:
        "27 Google Cloud Skill Badges (Vertex AI Gemini API, Gemini Enterprise Multi-Agent Workflows, Google AI Studio Prototyping, Cloud Vision/Speech/NL APIs, Manage Kubernetes in Google Cloud, Serverless APIs with API Gateway, Cloud Spanner, Dataplex, IAM Privileged Access, Cloud Security Fundamentals, LookML & Looker Data Models, Compute Engine Load Balancing, App Engine), plus Coursera Google AI Essentials V1 & IBM SkillsBuild Web Development Fundamentals.",
      credentialUrl: "https://www.credly.com/users/chinmay-agrawal.bdc5ce88",
    },
    {
      id: "cloud-ai-certs",
      kind: "certification",
      title: "Generative AI & Agentic Credentials",
      organization: "Coursera · Outskill · Google Skills",
      period: "2026",
      description:
        "Google Prompting Essentials (Coursera), Generative AI Mastermind (Outskill), GEAR Intro to Agents, and GDG on Campus verified participation.",
    },
  ],
  achievements: [
    {
      id: "credly-badges",
      kind: "achievement",
      title: "29 Verified Credly Badges (27 Google Cloud · Coursera · IBM SkillsBuild)",
      organization: "Credly Verified Transcript",
      period: "May – Nov 2026",
      description:
        "Earned 29 verified digital credentials spanning Vertex AI Gemini API, Multi-Agent Enterprise Workflows, Kubernetes, Cloud Spanner, API Gateway, IAM Security, LookML, Google AI Essentials V1, and IBM Web Development Fundamentals.",
      credentialUrl: "https://www.credly.com/users/chinmay-agrawal.bdc5ce88",
    },
    {
      id: "leetcode-streak",
      kind: "achievement",
      title: "87+ Day Java & DSA Streak · LeetCode, Codeforces & Devfolio",
      organization: "Competitive Programming & Hackathons",
      period: "2026 – Present",
      description:
        "Sustained an 87+ day Java & DSA coding streak on LeetCode covering Collections, Generics, and core algorithms; competed in Codeforces and Devfolio hackathons and shared consistent build logs on GitHub and LinkedIn.",
    },
    {
      id: "gdg-member",
      kind: "achievement",
      title: "Google Developer Group on Campus Member & Buildathon Contributor",
      organization: "GDG on Campus · VIT Chennai",
      period: "Jul 2026 – Present",
      description:
        "Active GDG on Campus member shipping prototypes at BUILD WITH GEMMA AI Buildathon, Paytm AI Agents Workshop, Build with AI, and Hacktoberfest Hack Day Chennai.",
    },
  ],
  contact: {
    headline: "LET'S BUILD SOMETHING MEANINGFUL.",
    subtext:
      "B.Tech CSE @ VIT Chennai · Available for hackathons, Java & full-stack software collaborations, Cloud & AI builds.",
    email: "chinmay1003400@gmail.com",
    github: "https://github.com/Chinmay-Agrawal929",
    linkedin: "https://www.linkedin.com/in/chinmay-agrawal-ca700/",
    otherLinks: [
      {
        id: "credly",
        label: "Credly · 29 Verified Cloud & AI Badges",
        url: "https://www.credly.com/users/chinmay-agrawal.bdc5ce88",
      },
      {
        id: "phone",
        label: "Phone · +91-90782-76611 (Chennai 600127)",
        url: "tel:+919078276611",
      },
      {
        id: "legacy-portfolio",
        label: "Terminal Portfolio · chinmay-agrawal929.github.io",
        url: "https://chinmay-agrawal929.github.io",
      },
    ],
  },
};

export interface ConstellationNodeMeta {
  id: ConstellationNodeId;
  label: string;
  code: string;
  subtitle: string;
  position: [number, number, number];
  connections: ConstellationNodeId[];
}

export const CONSTELLATION_NODES: ConstellationNodeMeta[] = [
  {
    id: "about",
    label: "ABOUT",
    code: "01",
    subtitle: "VIT Chennai · Java & AI engineering philosophy",
    position: [-2.75, 1.35, 0.45],
    connections: ["skills", "projects", "education", "contact"],
  },
  {
    id: "skills",
    label: "SKILLS",
    code: "02",
    subtitle: "Java, Full-Stack, Cloud & Local AI ecosystem",
    position: [-0.25, 2.0, -0.75],
    connections: ["about", "projects", "experience"],
  },
  {
    id: "projects",
    label: "PROJECTS",
    code: "03",
    subtitle: "V-Link, JARVIS OS, SafeStep & 3D systems",
    position: [2.45, 1.45, 0.2],
    connections: ["about", "skills", "experience"],
  },
  {
    id: "experience",
    label: "EXPERIENCE",
    code: "04",
    subtitle: "Google Cloud Arcade, GDG VIT & Hackathons",
    position: [2.7, -0.95, -0.35],
    connections: ["skills", "projects", "education"],
  },
  {
    id: "education",
    label: "EDUCATION",
    code: "05",
    subtitle: "B.Tech CSE @ VIT Chennai & Certifications",
    position: [-0.35, -1.75, 0.65],
    connections: ["about", "experience", "contact"],
  },
  {
    id: "contact",
    label: "CONTACT",
    code: "06",
    subtitle: "Email, Phone, GitHub & LinkedIn",
    position: [-2.85, -1.05, -0.45],
    connections: ["about", "education"],
  },
];
