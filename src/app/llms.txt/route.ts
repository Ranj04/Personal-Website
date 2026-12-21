import { currentRole, previousRoles, type Role } from "@/data/roles";
import { getProjects } from "@/lib/github";
import { prettyName, type Project } from "@/lib/projects";
import {
  email,
  getSiteUrl,
  githubUrl,
  linkedinUrl,
  siteDescription,
  siteName,
} from "@/lib/site";

// llms.txt (https://llmstxt.org): a plain-Markdown summary of the site for AI
// agents and LLM crawlers. Shares the GitHub data (and ISR window) with the page.
export const revalidate = 3600;

function projectLine(p: Project): string {
  const link = p.live ?? p.url;
  const title = link ? `[${prettyName(p.name)}](${link})` : prettyName(p.name);
  const meta = [
    p.languages.length ? p.languages.join(", ") : null,
    p.tags.length ? `built with ${p.tags.join(", ")}` : null,
    p.url ? null : "private repo",
  ]
    .filter(Boolean)
    .join("; ");
  const detail = [p.description, meta && `(${meta})`].filter(Boolean).join(" ");
  return `- ${title}${detail ? `: ${detail}` : ""}`;
}

function roleLine(r: Role): string {
  const company = r.url ? `[${r.company}](${r.url})` : r.company;
  return `- ${r.title} at ${company} (${r.period}): ${r.summary}`;
}

export async function GET() {
  const url = getSiteUrl();
  const projects = await getProjects();
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  const body = `# ${siteName}

> ${siteDescription}

## About

- Agentic AI/ML engineer and full-stack developer in San Francisco; recent computer science graduate of San Francisco State University.
- ${currentRole.title} (FDE) at [${currentRole.company}](${currentRole.url}) (YC F25), which builds AI agents that automate back-office operations for revenue cycle companies and healthcare providers. ${currentRole.summary}
- Focus: autonomous systems, the full-stack and mobile apps around them, and the harness that makes agents reliable.
- Open to talking agents and healthcare automation, and to collaborating on agent projects.

## Previous roles

${previousRoles.map(roleLine).join("\n")}

## Contact

- Website: ${url}
- Email: ${email}
- GitHub: ${githubUrl}
- LinkedIn: ${linkedinUrl}

## Featured projects

${featured.map(projectLine).join("\n") || "- See GitHub."}

## Other projects

${rest.map(projectLine).join("\n") || `- See ${githubUrl}`}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
