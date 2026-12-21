// Pure, dependency-free contribution-calendar shaping. Kept free of "@/..."
// imports so it can be unit-verified directly (see scripts/verify-projects.mts)
// and shared by the server fetch (lib/github.ts) and the client heatmap.

/** One calendar day as GitHub reports it. `date` is "YYYY-MM-DD". */
export type ContributionDay = { date: string; count: number };

/**
 * A gap-free daily series: `counts[i]` is the day `i` days after `start`.
 * Compact on the wire (one date + an int array) and lets the UI derive any
 * day's date from its index.
 */
export type ContributionSeries = { start: string; counts: number[] };

export type ContributionSummary = {
  total: number;
  activeDays: number;
  longestStreak: number; // consecutive days with at least one contribution
  bestMonth: { key: string; total: number } | null; // key is "YYYY-MM"
};

const DAY_MS = 86_400_000;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

function toUtc(date: string): number {
  return Date.parse(`${date}T00:00:00Z`);
}

/** The "YYYY-MM-DD" date `index` days after `start` (UTC, so no DST drift). */
export function dateAt(start: string, index: number): string {
  return new Date(toUtc(start) + index * DAY_MS).toISOString().slice(0, 10);
}

/**
 * Sort, dedupe, and zero-fill raw days into a gap-free series. Returns null
 * when there's nothing usable, so callers can render the unavailable state.
 */
export function toSeries(days: ContributionDay[]): ContributionSeries | null {
  const byDate = new Map<string, number>();
  for (const d of days) {
    if (!ISO_DAY.test(d.date) || Number.isNaN(toUtc(d.date))) continue;
    if (!Number.isFinite(d.count) || d.count < 0) continue;
    byDate.set(d.date, Math.round(d.count));
  }
  if (byDate.size === 0) return null;

  const dates = [...byDate.keys()].sort();
  const start = dates[0];
  const length =
    Math.round((toUtc(dates[dates.length - 1]) - toUtc(start)) / DAY_MS) + 1;
  const counts = Array.from(
    { length },
    (_, i) => byDate.get(dateAt(start, i)) ?? 0,
  );
  return { start, counts };
}

/** Month totals in calendar order, keyed "YYYY-MM". */
export function monthlyTotals(
  series: ContributionSeries,
): { key: string; total: number }[] {
  const totals = new Map<string, number>();
  series.counts.forEach((count, i) => {
    const key = dateAt(series.start, i).slice(0, 7);
    totals.set(key, (totals.get(key) ?? 0) + count);
  });
  return [...totals].map(([key, total]) => ({ key, total }));
}

export function summarize(series: ContributionSeries): ContributionSummary {
  let total = 0;
  let activeDays = 0;
  let longestStreak = 0;
  let run = 0;
  for (const count of series.counts) {
    total += count;
    if (count > 0) {
      activeDays++;
      run++;
      if (run > longestStreak) longestStreak = run;
    } else {
      run = 0;
    }
  }

  // Ties go to the most recent month.
  let bestMonth: ContributionSummary["bestMonth"] = null;
  for (const month of monthlyTotals(series)) {
    if (month.total > 0 && (!bestMonth || month.total >= bestMonth.total)) {
      bestMonth = month;
    }
  }

  return { total, activeDays, longestStreak, bestMonth };
}

/**
 * Upper bounds for intensity levels 1–3 (anything above the last is level 4):
 * the quartiles of the *active* days. GitHub scales its own levels to the
 * busiest day, so one outlier day flattens the rest of the year into the
 * dimmest shade; quartiles keep the ramp evenly used.
 */
export function levelThresholds(counts: number[]): [number, number, number] {
  const active = counts.filter((c) => c > 0).sort((a, b) => a - b);
  if (active.length === 0) return [0, 0, 0];
  const quantile = (p: number) =>
    active[Math.max(0, Math.ceil(p * active.length) - 1)];
  return [quantile(0.25), quantile(0.5), quantile(0.75)];
}

/** 0 for an empty day, else 1–4 against `levelThresholds`. */
export function levelFor(
  count: number,
  thresholds: [number, number, number],
): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count <= thresholds[0]) return 1;
  if (count <= thresholds[1]) return 2;
  if (count <= thresholds[2]) return 3;
  return 4;
}

/**
 * Parse the public profile calendar (github.com/users/<login>/contributions).
 * Each day is a <td data-date id> cell whose count lives in a sibling
 * <tool-tip for=id> ("12 contributions on March 4th." / "No contributions…").
 * Used only when the GraphQL API is unavailable; returns [] if the markup has
 * changed, which the caller treats as "no data".
 */
export function parseContributionsHtml(html: string): ContributionDay[] {
  const dateById = new Map<string, string>();
  for (const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]*"[^>]*>/g)) {
    const date = tag.match(/\bdata-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
    const id = tag.match(/\bid="([^"]+)"/)?.[1];
    if (date && id) dateById.set(id, date);
  }

  const days: ContributionDay[] = [];
  for (const [, attrs, text] of html.matchAll(
    /<tool-tip\b([^>]*)>([^<]*)<\/tool-tip>/g,
  )) {
    const id = attrs.match(/\bfor="([^"]+)"/)?.[1];
    const date = id ? dateById.get(id) : undefined;
    if (!date) continue;
    const label = text.trim();
    const count = /^no\b/i.test(label)
      ? 0
      : Number(label.match(/^([\d,]+)\s+contribution/i)?.[1]?.replace(/,/g, ""));
    if (Number.isFinite(count)) days.push({ date, count });
  }
  return days;
}
