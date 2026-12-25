"use client";

import { useId, useState } from "react";
import { cn } from "cn";
import { ChartBubble, colorOf } from "@/components/ui/chart-parts";
import {
  ChartLegend,
  ChartSpot,
  ChartStrips,
  ChartWaiting,
  curveThrough,
  partColors,
  placeOf,
  round,
  scaleOf,
  useChartPoints,
  writersOf,
  type ChartPlace,
  type ChartSeries,
} from "@/components/ui/chart-plot";
import { Select } from "@/components/ui/select";

export interface StackedAreaChartRange {
  /** What the list says, like "Last 30 days". Each one needs a different name. */
  name: string;
  /** How many days it shows, counted back from the last one. */
  days: number;
}

export interface StackedAreaChartProps {
  title: string;
  /** The days, from the first to the last, like "2026-12-24". */
  dates: readonly string[];
  /**
   * What each day is made of, from the bottom up. Up to six, with values of zero or more. Leave it
   * undefined while it's still loading.
   */
  series: readonly ChartSeries[] | undefined;
  /** What the numbers count, like "visitors". */
  label: string;
  /** How far back people can look. The first one is picked at the start. */
  ranges?: readonly StackedAreaChartRange[];
  /** Names the list of ranges for screen readers. */
  rangeLabel?: string;
  /** How to write the values, like { style: "currency", currency: "EUR" }. */
  format?: Intl.NumberFormatOptions;
  /** How to write dates and numbers, like "en-GB" or "fr". */
  locale?: string;
  className?: string;
}

const pastRanges: readonly StackedAreaChartRange[] = [
  { name: "Last 3 months", days: 90 },
  { name: "Last 30 days", days: 30 },
  { name: "Last 7 days", days: 7 },
];

const day = 24 * 60 * 60 * 1000;

/** How much there was each day, and what it was made of. People pick how far back it goes. */
export function StackedAreaChart({
  title,
  dates,
  series,
  label,
  ranges = pastRanges,
  rangeLabel = "Time range",
  format,
  locale = "en",
  className,
}: StackedAreaChartProps) {
  const id = useId();
  const [picked, setPicked] = useState(ranges[0]?.name);
  const range = ranges.find(({ name }) => name === picked) ?? ranges[0];

  const parts = (series ?? []).map(({ name, values, color }, i) => ({
    name,
    values,
    color: colorOf(color ?? partColors[i % partColors.length]),
  }));
  /** How high each part goes on each day, on top of the ones below it. */
  const tops = parts.map((_, part) =>
    dates.map((_, i) => parts.slice(0, part + 1).reduce((sum, { values }) => sum + (values[i] ?? 0), 0)),
  );
  const totals = tops.at(-1) ?? dates.map(() => 0);

  const start = Date.parse(dates.at(-1) ?? "") - (range?.days ?? Infinity) * day;
  const first = Math.max(dates.findIndex((date) => Date.parse(date) > start), 0);
  const shown = dates.slice(first);
  const shownTotals = totals.slice(first);
  const scale = scaleOf(shownTotals);

  const points = useChartPoints(shown.length);
  const { spot } = points;
  const x = placeOf(spot ?? 0, shown.length, true);
  const at = first + (spot ?? 0);

  const write = writersOf(locale, format);
  // A date without a time is midnight in London, wherever the visitor is.
  const shortDate = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" });
  const fullDate = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

  // All the days are always drawn. A shorter range only zooms in on the last ones.
  const all = scaleOf(totals);
  const places = tops.map((values) =>
    values.map((value, i): ChartPlace => [
      placeOf(i, dates.length, true) * 100,
      100 - all.place(value) * 100,
    ]),
  );
  const last = shown.length - 1;
  const wider = Math.max(dates.length - 1, 1) / Math.max(last, 1);
  const higher = scale.place(1) / all.place(1);
  const zoom = `translate(${round((-first * 100) / Math.max(last, 1))}px, ${round(100 - 100 * higher)}px) scale(${round(wider)}, ${round(higher)})`;

  // Below the days, counted back from the last one, so that one always has its name.
  const step = Math.max(Math.ceil(last / 10), 1);
  const gaps = Math.floor(last / step);

  return (
    <section
      aria-labelledby={id}
      aria-busy={!series}
      className={cn("@container w-5xl max-w-full rounded-2xl border border-border bg-card text-card-foreground", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-b border-border p-5 @2xl:px-7">
        <div className="flex flex-col gap-1">
          <h3 id={id} className="text-lg leading-tight font-bold tracking-tight">
            {title}
          </h3>
          {series ? (
            <p aria-live="polite" className="text-sm text-muted-foreground tabular-nums">
              {write.full(shownTotals.reduce((sum, value) => sum + value, 0))} {label}
            </p>
          ) : (
            <ChartWaiting className="my-0.5 h-4 w-32 rounded-md" />
          )}
        </div>
        {ranges.length > 1 && (
          <Select
            aria-label={rangeLabel}
            options={ranges.map(({ name }) => ({ value: name, label: name }))}
            value={range.name}
            onValueChange={(name) => name !== null && setPicked(name)}
            className="w-40"
            triggerClassName="border-border"
          />
        )}
      </div>

      {series ? (
        <div className="px-5 pt-10 pb-6 @2xl:px-7">
          <div className="relative h-56 @2xl:h-64">
            {scale.steps.map((value) => (
              <div
                key={value}
                style={{ bottom: `${scale.place(value) * 100}%` }}
                className="absolute inset-x-0 translate-y-1/2 border-t border-border"
              />
            ))}

            {/* Comes in from the left. The days before the first one stay cut off. */}
            <div
              aria-hidden
              className="absolute inset-0 [clip-path:inset(-1rem_0)] transition-[clip-path] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none starting:[clip-path:inset(-1rem_100%_-1rem_0)]"
            >
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="size-full overflow-visible forced-color-adjust-none"
              >
                <defs>
                  {parts.map(({ color }, part) => (
                    <linearGradient key={part} id={`${id}-${part}`} x1="0" y1="0" x2="0" y2="1">
                      <stop stopColor={color} stopOpacity="0.6" />
                      <stop offset="1" stopColor={color} stopOpacity="0.08" />
                    </linearGradient>
                  ))}
                </defs>
                <g
                  style={{ transform: zoom }}
                  className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                >
                  {dates.length > 1 &&
                    parts.map(({ name, color }, part) => {
                      const top = curveThrough(places[part]);
                      // Back along the part below, or along the ground.
                      const floor = part
                        ? curveThrough([...places[part - 1]].reverse()).replace("M", "L")
                        : "V100H0";
                      return (
                        <g key={name}>
                          <path d={`${top}${floor}Z`} fill={`url(#${id}-${part})`} />
                          <path
                            d={top}
                            stroke={color}
                            strokeWidth="1.5"
                            strokeLinejoin="round"
                            vectorEffect="non-scaling-stroke"
                            className="fill-none"
                          />
                        </g>
                      );
                    })}
                </g>
              </svg>
            </div>

            {spot !== undefined && (
              <>
                <div
                  aria-hidden
                  style={{ left: `${round(x * 100)}%` }}
                  className="absolute inset-y-0 border-l border-foreground/25 transition-[left] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                />
                {parts.map(({ name, color }, part) => (
                  <ChartSpot key={name} x={x} y={scale.place(tops[part][at])}>
                    <span
                      style={{ background: color }}
                      className="absolute inset-[3px] rounded-[32%] ring-2 ring-card forced-color-adjust-none"
                    />
                    {part === parts.length - 1 && (
                      <ChartBubble
                        value={`${write.full(totals[at])} ${label}`}
                        share={x}
                        // From the top down, like the areas.
                        rows={parts
                          .map(({ name, values, color }) => ({
                            name,
                            value: write.full(values[at] ?? 0),
                            color,
                          }))
                          .reverse()}
                      >
                        {fullDate.format(new Date(dates[at]))}
                      </ChartBubble>
                    )}
                  </ChartSpot>
                ))}
              </>
            )}
            <ChartStrips
              points={points}
              labelledBy={id}
              isEdgeToEdge
              words={shown.map(
                (date, i) =>
                  `${fullDate.format(new Date(date))}: ${write.full(shownTotals[i])} ${label}. ${parts.map(({ name, values }) => `${name} ${write.full(values[first + i] ?? 0)}`).join(", ")}`,
              )}
            />
          </div>

          <div aria-hidden className="relative mt-3 h-4 text-xs leading-4 text-muted-foreground">
            {Array.from({ length: gaps + 1 }, (_, turn) => {
              const i = last - turn * step;
              const x = placeOf(i, shown.length, true);
              // The first and the last one stay inside.
              const shift = x === 0 ? 0 : x === 1 ? -100 : -50;
              return (
                <span
                  key={turn}
                  style={{ left: `${round(x * 100)}%`, translate: `${shift}%` }}
                  className={cn(
                    "absolute whitespace-nowrap",
                    // Where there's little room, a few are enough.
                    turn % Math.ceil(gaps / 4) > 0 && "@max-2xl:hidden",
                  )}
                >
                  {shortDate.format(new Date(shown[i]))}
                </span>
              );
            })}
          </div>
          <ChartLegend items={[...parts].reverse()} className="mt-5 justify-center" />
        </div>
      ) : (
        <div className="px-5 pt-10 pb-6 @2xl:px-7">
          {/* As high as the chart with everything below it, so nothing moves when the numbers come in. */}
          <ChartWaiting className="h-73 @2xl:h-81" />
        </div>
      )}
    </section>
  );
}
