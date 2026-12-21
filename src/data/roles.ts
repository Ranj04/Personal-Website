export type Role = {
  title: string;
  company: string;
  url?: string; // company site
  period: string; // short, human-readable
  summary: string; // one line; used by /llms.txt
};

export const currentRole: Role = {
  title: "Forward Deployed Engineer",
  company: "Clicks Health",
  url: "https://clickshealth.com",
  period: "Dec 2026 – present",
  summary:
    "Builds and ships AI agents that take repetitive revenue cycle work off healthcare teams, inside the systems they already use.",
};

// Shown in the small "previously" list in the About section, newest first.
export const previousRoles: Role[] = [
  {
    title: "Founding Engineer",
    company: "Avior",
    url: "https://useavior.com",
    period: "Jun – Dec 2026",
    summary:
      "First engineer at a stablecoin-native neobank. Built the AI CFO agent and launched core financial workflows on web and mobile.",
  },
  {
    title: "Forward Deployed Engineer",
    company: "Jeeeth.ai",
    url: "https://jeeeth.ai",
    period: "Sep 2025 – Jul 2026",
    summary:
      "Built the client data ingestion and RAG pipeline for a therapeutic GenAI platform combining XR/VR with IoT biofeedback.",
  },
];
