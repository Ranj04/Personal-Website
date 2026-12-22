import Image from "next/image";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Section } from "@/components/section";
import { Hero } from "@/components/hero";
import { Projects } from "@/components/projects";
import { LinkedInFeed } from "@/components/linkedin-feed";
import { GitHubActivity } from "@/components/github-activity";
import { Intro } from "@/components/intro";
import { Socials } from "@/components/socials";
import { PreviousRoles } from "@/components/previous-roles";
import { currentRole } from "@/data/roles";
import { getProjects } from "@/lib/github";

export const revalidate = 3600; // ISR: refresh GitHub data hourly

export default async function Home() {
  const projects = await getProjects();

  return (
    <>
      <Intro />
      <SiteNav />

      <main id="top" className="flex-1">
        <Hero />

        <Section id="about" eyebrow="about" title="About">
          {/* TODO: replace with final bio copy — placeholder is written in-voice. */}
          <div className="grid gap-10 md:grid-cols-[1.6fr_1fr]">
            <div className="space-y-4 text-muted-foreground">
              <p className="text-lg text-foreground/90">
                I&apos;m Ranjiv — an agentic AI/ML engineer and full stack developer. Recent CS grad at San
                Francisco State, now a Forward Deployed Engineer at{" "}
                <a
                  href={currentRole.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand transition-colors hover:text-brand-2"
                >
                  Clicks Health
                </a>{" "}
                (YC F25).
              </p>
              <p>
                Clicks Health builds AI agents that automate back-office operations for revenue cycle
                companies and healthcare providers. The agents work across EHRs, payer portals, desktop
                apps, and legacy systems, and escalate when a call needs human judgment.
              </p>
              <p>
                I work directly with the CEO and our healthcare clients to build and ship those agents,
                taking repetitive revenue cycle work off their teams inside the systems they already use.
              </p>
              <p>
              I focus on building autonomous systems and the full-stack/mobile apps, as well as the harness around them — with a product lens on what&apos;s worth shipping. Off the clock: hiking and basketball.
              </p>
              <p>
                I work full-stack, live in the terminal, and ship from GitHub.
              </p>
            </div>
            <div className="space-y-6">
              <Image
                src="/ranjiv-avatar.jpg"
                alt="Ranjiv Jithendran"
                width={112}
                height={112}
                className="size-28 rounded-full object-cover ring-1 ring-border"
              />
              <dl className="space-y-3 font-mono text-sm">
                <div className="flex gap-4">
                  <dt className="w-24 shrink-0 text-muted-foreground">location</dt>
                  <dd>San Francisco</dd>
                </div>
                <div className="flex gap-4">
                  <dt className="w-24 shrink-0 text-muted-foreground">focus</dt>
                  <dd>agentic systems · full-stack</dd>
                </div>
                <div className="flex gap-4">
                  <dt className="w-24 shrink-0 text-muted-foreground">currently</dt>
                  <dd>fde @ clicks health (yc f25)</dd>
                </div>
              </dl>
            </div>
          </div>
          <PreviousRoles />
        </Section>

        <Section id="activity" ariaLabel="GitHub activity">
          <GitHubActivity />
        </Section>

        <Section id="projects" ariaLabel="Projects">
          <Projects projects={projects} />
        </Section>

        <Section id="linkedin" eyebrow="linkedin" title="LinkedIn">
          <LinkedInFeed />
        </Section>

        <Section id="contact" eyebrow="contact" title="Get in touch">
          <p className="max-w-2xl text-muted-foreground">
            The fastest way to reach me is email. I&apos;m always up for talking
            agents and healthcare automation, and for collaborating on agent
            projects.
          </p>
          <a
            href="mailto:ranjiv.jithendran@gmail.com"
            className="mt-6 inline-block text-2xl font-semibold tracking-tight underline-offset-4 transition-colors hover:text-brand sm:text-3xl"
          >
            ranjiv.jithendran@gmail.com
          </a>
          <Socials className="mt-8" />
        </Section>
      </main>

      <SiteFooter />
    </>
  );
}
