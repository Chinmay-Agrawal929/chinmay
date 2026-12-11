export type PortfolioThemeId =
  | "electric"
  | "obsidian-gold"
  | "cyber-crimson"
  | "emerald-matrix";

export interface PortfolioTheme {
  id: PortfolioThemeId;
  name: string;
  subtitle: string;
  bg: string;
  surface: string;
  primary: string;
  accent: string;
  highlight: string;
  glowRgba: string;
}

export const PORTFOLIO_THEMES: PortfolioTheme[] = [
  {
    id: "electric",
    name: "Electric Mind",
    subtitle: "Kerago Signature",
    bg: "#050505",
    surface: "#0d0f14",
    primary: "#428BFF",
    accent: "#A8D8FF",
    highlight: "#FFFFFF",
    glowRgba: "rgba(66, 139, 255, 0.35)",
  },
  {
    id: "obsidian-gold",
    name: "Obsidian Gold",
    subtitle: "Sovereign Neural",
    bg: "#050505",
    surface: "#12100c",
    primary: "#D4A853",
    accent: "#F5DEB3",
    highlight: "#FFFDF5",
    glowRgba: "rgba(212, 168, 83, 0.34)",
  },
  {
    id: "cyber-crimson",
    name: "Synapse Crimson",
    subtitle: "High Voltage",
    bg: "#050505",
    surface: "#140b0e",
    primary: "#FF3B5C",
    accent: "#FFA6B7",
    highlight: "#FFFFFF",
    glowRgba: "rgba(255, 59, 92, 0.34)",
  },
  {
    id: "emerald-matrix",
    name: "Bio Matrix",
    subtitle: "Organic Signal",
    bg: "#050505",
    surface: "#091310",
    primary: "#22D3A6",
    accent: "#9CF6DC",
    highlight: "#FFFFFF",
    glowRgba: "rgba(34, 211, 166, 0.34)",
  },
];

export function getThemeById(id: PortfolioThemeId): PortfolioTheme {
  return PORTFOLIO_THEMES.find((t) => t.id === id) ?? PORTFOLIO_THEMES[0];
}
