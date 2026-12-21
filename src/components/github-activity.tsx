import { ContributionGraph } from "@/components/contribution-graph";
import { monthlyTotals, summarize } from "@/lib/contributions";
import { getContributions } from "@/lib/github";
import { githubUrl } from "@/lib/site";

const number = (n: number) => n.toLocaleString("en-US");

/** "2026-12" → "Dec 2026" (fixed locale + UTC; lowercased by CSS where shown). */
function monthLabel(key: string): string {
  return new Date(`${key}-01T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function Stat({
  label,
  value,
  unit,
}: {
  label: string;
  value: string;
  unit?: string;
}) {
  return (
    // dt precedes dd in the DOM; `order` puts the figure on top visually.
    <div className="flex flex-col gap-1.5">
      <dt className="order-2 font-mono text-xs lowercase tracking-[0.04em] text-muted-foreground">
        {label}
      </dt>
      <dd className="font-mono text-3xl font-semibold tracking-[-0.04em] tabular-nums">
        {value}
        {unit && (
          <span className="ml-1.5 text-sm font-normal lowercase tracking-normal text-muted-foreground">
            {unit}
          </span>
        )}
      </dd>
    </div>
  );
}

/**
 * GitHub activity: four figures and the last year's contribution heatmap.
 * Data comes from lib/github.ts on the same hourly ISR window as the projects.
 */
export async function GitHubActivity() {
  const series = await getContributions();

  const header = (
    <header className="mb-8 flex items-baseline justify-between gap-4 border-b border-border pb-4">
      <h2 className="font-mono text-sm lowercase tracking-[0.08em] text-foreground">
        activity
      </h2>
      <span className="font-mono text-xs text-muted-foreground">
        <span className="hidden sm:inline">last 12 months · </span>live from{" "}
        <a
          href={githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline-offset-4 transition-colors hover:text-brand hover:underline"
        >
          github <span aria-hidden="true">↗</span>
        </a>
      </span>
    </header>
  );

  if (!series) {
    return (
      <div>
        {header}
        <div className="border border-dashed border-border p-12 text-center">
          <p className="font-mono text-sm text-muted-foreground">
            Activity is unavailable right now. See it directly on{" "}
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand underline-offset-4 hover:underline"
            >
              GitHub
            </a>
            .
          </p>
        </div>
      </div>
    );
  }

  const { total, activeDays, longestStreak, bestMonth } = summarize(series);
  const months = monthlyTotals(series);

  return (
    <div>
      {header}

      <dl className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
        <Stat label="contributions" value={number(total)} />
        <Stat label="active days" value={number(activeDays)} />
        <Stat
          label="longest streak"
          value={number(longestStreak)}
          unit={longestStreak === 1 ? "day" : "days"}
        />
        {bestMonth && (
          <Stat
            label="best month"
            value={number(bestMonth.total)}
            unit={monthLabel(bestMonth.key)}
          />
        )}
      </dl>

      <div className="mt-10">
        <ContributionGraph
          series={series}
          summary={`Contribution calendar: ${number(total)} contributions across ${number(activeDays)} days in the last 12 months. Focus the graph and use the arrow keys to read individual days.`}
        />
      </div>

      {/* The same data without the picture, for screen readers. */}
      <table className="sr-only">
        <caption>GitHub contributions by month</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Contributions</th>
          </tr>
        </thead>
        <tbody>
          {months.map((m) => (
            <tr key={m.key}>
              <th scope="row">{monthLabel(m.key)}</th>
              <td>{number(m.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
