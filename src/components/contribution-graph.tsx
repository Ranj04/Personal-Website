"use client";

import { useMemo, useState } from "react";
import {
  dateAt,
  levelFor,
  levelThresholds,
  type ContributionSeries,
} from "@/lib/contributions";

// SVG user units; the graph scales fluidly with its container via the viewBox.
const CELL = 11;
const GAP = 3;
const PITCH = CELL + GAP;
const ROWS = 7; // Sunday → Saturday, top to bottom

type DateParts = Intl.DateTimeFormatOptions;
const DAY: DateParts = { weekday: "short", month: "short", day: "numeric" };
const MONTH: DateParts = { month: "short" };
const MONTH_YEAR: DateParts = { month: "short", year: "numeric" };

/** Fixed locale + UTC so server and client render identical strings. */
function label(date: string, parts: DateParts): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    ...parts,
    timeZone: "UTC",
  });
}

const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

const KEY_STEPS: Record<string, number> = {
  ArrowLeft: -ROWS,
  ArrowRight: ROWS,
  ArrowUp: -1,
  ArrowDown: 1,
};

/**
 * The last year of GitHub contributions as a week-by-weekday heatmap.
 *
 * One hue, five steps (see the .heat-* ramp in globals.css). Instead of a
 * floating tooltip, the day under the pointer prints to a terminal-style
 * readout below the grid: hover or drag across it, or focus the graph and use
 * the arrow keys. The whole pitch around a cell is its hit target, not just
 * the painted square.
 */
export function ContributionGraph({
  series,
  summary,
}: {
  series: ContributionSeries;
  summary: string; // accessible description of the whole graph
}) {
  const [active, setActive] = useState<number | null>(null);
  const days = series.counts.length;

  const { offset, cols, width, height, cells, months } = useMemo(() => {
    // Empty slots before the first day, so every column runs Sunday → Saturday.
    const offset = new Date(`${series.start}T00:00:00Z`).getUTCDay();
    const cols = Math.ceil((offset + series.counts.length) / ROWS);
    const thresholds = levelThresholds(series.counts);

    const cells = series.counts.map((count, i) => {
      const slot = offset + i;
      return {
        x: Math.floor(slot / ROWS) * PITCH,
        y: (slot % ROWS) * PITCH,
        level: levelFor(count, thresholds),
      };
    });

    // A month is named on the first column that begins inside it.
    const starts: { col: number; text: string }[] = [];
    let previous = "";
    for (let col = 0; col < cols; col++) {
      const date = dateAt(series.start, Math.max(0, col * ROWS - offset));
      const month = date.slice(0, 7);
      if (month !== previous) {
        starts.push({ col, text: label(date, MONTH) });
        previous = month;
      }
    }
    // Skip names that would collide with the next one or run off the right edge.
    const months = starts.filter(
      (m, i) =>
        m.col <= cols - 3 &&
        (i === starts.length - 1 || starts[i + 1].col - m.col >= 3),
    );

    return {
      offset,
      cols,
      width: cols * PITCH - GAP,
      height: ROWS * PITCH - GAP,
      cells,
      months,
    };
  }, [series]);

  function dayFromPointer(e: React.PointerEvent<SVGSVGElement>): number | null {
    const box = e.currentTarget.getBoundingClientRect();
    if (box.width === 0 || box.height === 0) return null;
    const col = clamp(
      Math.floor(((e.clientX - box.left) / box.width) * cols),
      0,
      cols - 1,
    );
    const row = clamp(
      Math.floor(((e.clientY - box.top) / box.height) * ROWS),
      0,
      ROWS - 1,
    );
    const day = col * ROWS + row - offset;
    return day >= 0 && day < days ? day : null;
  }

  function handleKeyDown(e: React.KeyboardEvent<SVGSVGElement>) {
    if (e.key === "Escape") {
      setActive(null);
      return;
    }
    const step = KEY_STEPS[e.key];
    if (step === undefined) return;
    e.preventDefault(); // keep the arrows from scrolling the page
    setActive((current) => {
      if (current === null) return days - 1; // begin at the most recent day
      const next = current + step;
      return next >= 0 && next < days ? next : current;
    });
  }

  const activeCell = active === null ? null : cells[active];
  const activeCount = active === null ? 0 : series.counts[active];

  return (
    <div>
      <div aria-hidden="true" className="relative mb-1.5 h-4">
        {months.map((m) => (
          <span
            key={m.col}
            className="absolute top-0 font-mono text-[0.625rem] lowercase leading-4 text-muted-foreground"
            style={{ left: `${((m.col * PITCH) / width) * 100}%` }}
          >
            {m.text}
          </span>
        ))}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={summary}
        tabIndex={0}
        onPointerDown={(e) => setActive(dayFromPointer(e))}
        onPointerMove={(e) => setActive(dayFromPointer(e))}
        onPointerLeave={(e) => {
          // Touch has no hover: leave the tapped day on screen after lift-off.
          if (e.pointerType === "mouse") setActive(null);
        }}
        onKeyDown={handleKeyDown}
        onBlur={() => setActive(null)}
        className="block h-auto w-full touch-pan-y overflow-visible rounded-[3px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
      >
        {cells.map((cell, i) => (
          <rect
            key={i}
            x={cell.x}
            y={cell.y}
            width={CELL}
            height={CELL}
            rx={2}
            className={`heat-${cell.level}`}
          />
        ))}
        {activeCell && (
          <rect
            x={activeCell.x - 1}
            y={activeCell.y - 1}
            width={CELL + 2}
            height={CELL + 2}
            rx={3}
            fill="none"
            stroke="var(--foreground)"
            strokeWidth={1}
            pointerEvents="none"
          />
        )}
      </svg>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 font-mono text-xs lowercase text-muted-foreground">
        <p aria-live="polite">
          {active === null ? (
            <>
              {label(series.start, MONTH_YEAR)} –{" "}
              {label(dateAt(series.start, days - 1), MONTH_YEAR)}
            </>
          ) : (
            <>
              <span className="text-foreground">
                {activeCount === 0
                  ? "no contributions"
                  : `${activeCount.toLocaleString("en-US")} contribution${activeCount === 1 ? "" : "s"}`}
              </span>{" "}
              · {label(dateAt(series.start, active), DAY)}
            </>
          )}
        </p>

        <div aria-hidden="true" className="flex items-center gap-2">
          <span>less</span>
          <svg
            viewBox={`0 0 ${5 * PITCH - GAP} ${CELL}`}
            className="block h-[11px] w-auto"
          >
            {[0, 1, 2, 3, 4].map((level) => (
              <rect
                key={level}
                x={level * PITCH}
                width={CELL}
                height={CELL}
                rx={2}
                className={`heat-${level}`}
              />
            ))}
          </svg>
          <span>more</span>
        </div>
      </div>
    </div>
  );
}
