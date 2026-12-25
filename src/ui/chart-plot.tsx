"use client";

import {
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "cn";
import { colorOf, useTapElsewhere, type ChartColor } from "@/components/ui/chart-parts";

// What charts with many points have in common: the scale, the names, and how to point at things.

/** In this order, parts that touch look different to color-blind people too. */
export const partColors: ChartColor[] = ["blue", "pink", "yellow", "red", "cyan", "orange"];

export interface ChartSeries {
  /** Each one needs a different name. */
  name: string;
  /** One for each name along the bottom, in the same order. */
  values: readonly number[];
  /** One of ours, or any CSS color. Without it, it gets the next one of ours. */
  color?: ChartColor;
}

export interface ChartScale {
  steps: readonly number[];
  /** How far up a value is, from 0 to 1. */
  place: (value: number) => number;
}

/** A scale in round steps. It starts at zero, unless `isFree` lets it start near the smallest value. */
export function scaleOf(values: readonly number[], isFree = false): ChartScale {
  const known = values.length ? values : [0];
  const low = isFree ? Math.min(...known) : Math.min(0, ...known);
  const high = isFree ? Math.max(...known) : Math.max(0, ...known);
  const rough = (high - low || 1) / 4;
  const size = 10 ** Math.floor(Math.log10(rough));
  const step = Math.max(
    size * [1, 2, 2.5, 5, 10].find((times) => times * size >= rough * 0.999)!,
    // Nobody sells half a shirt.
    known.every(Number.isInteger) ? 1 : 0,
  );
  const from = Math.floor(low / step);
  const to = Math.max(Math.ceil(high / step), from + 1);
  const steps = Array.from({ length: to - from + 1 }, (_, i) =>
    Number(((from + i) * step).toPrecision(12)),
  );
  return { steps, place: (value) => (value - steps[0]) / (steps[steps.length - 1] - steps[0]) };
}

/** Writes numbers in full, and in short for where there's little room, like "12.5K". */
export function writersOf(locale: string, format?: Intl.NumberFormatOptions) {
  // On its own line, because TypeScript only knows this one since ES2023.
  const whole = { trailingZeroDisplay: "stripIfInteger" as const, ...format };
  const full = new Intl.NumberFormat(locale, whole);
  const short = new Intl.NumberFormat(locale, {
    ...format,
    notation: "compact",
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  });
  return {
    full: (value: number) => full.format(value),
    short: (value: number) => short.format(value),
    /** Next to a scale, all the numbers are written the same way. */
    step: (value: number, { steps }: ChartScale) =>
      (Math.max(...steps.map(Math.abs)) < 10_000 ? full : short).format(value),
  };
}

export type ChartPlace = readonly [x: number, y: number];

/** Draws a smooth line. Between two places, it never goes higher or lower than both of them. */
export function curveThrough(places: readonly ChartPlace[]) {
  const steepness = (i: number) => {
    const between = (a?: ChartPlace, b?: ChartPlace) => a && b && (b[1] - a[1]) / (b[0] - a[0]);
    const before = between(places[i - 1], places[i]);
    const after = between(places[i], places[i + 1]);
    if (before === undefined || after === undefined) return before ?? after ?? 0;
    return before * after > 0 ? (2 * before * after) / (before + after) : 0;
  };
  return places
    .map(([x, y], i) => {
      if (i === 0) return `M${round(x)} ${round(y)}`;
      const [fromX, fromY] = places[i - 1];
      const third = (x - fromX) / 3;
      const bend = [
        fromX + third,
        fromY + steepness(i - 1) * third,
        x - third,
        y - steepness(i) * third,
        x,
        y,
      ];
      return `C${bend.map(round).join(" ")}`;
    })
    .join("");
}

/** The server and the browser don't agree on the last digits of some numbers. */
export const round = (number: number) => Math.round(number * 1e3) / 1e3;

/**
 * Finds out which point the mouse, a finger or the keyboard is on. The chart is one stop for the Tab
 * key, and the arrow keys go from point to point. With rows, up and down go to the next row.
 */
export function useChartPoints(count: number, perRow = 1) {
  const area = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<number>();
  const [stop, setStop] = useState(0);
  useTapElsewhere(area, setSpot);

  const show = (target: EventTarget | null) => {
    const point = (target as Element | null)?.closest<HTMLElement>("[data-point]");
    setSpot(point ? Number(point.dataset.point) : undefined);
  };
  const current = Math.min(stop, count - 1);

  return {
    /** The point that has the bubble. */
    spot: spot !== undefined && spot < count ? spot : undefined,
    /** For the element that all the points are in. */
    area: {
      ref: area,
      role: "group",
      onPointerOver: ({ target }: PointerEvent) => show(target),
      // The point that the keyboard is on gets the bubble back.
      onPointerLeave: ({ pointerType, currentTarget }: PointerEvent) => {
        if (pointerType !== "touch") show(currentTarget.querySelector(":focus-visible"));
      },
      // A finger that slides over the points would otherwise stay with the first one.
      onPointerDown: ({ target, pointerId }: PointerEvent) => {
        const point = target as Element;
        if (point.hasPointerCapture(pointerId)) point.releasePointerCapture(pointerId);
      },
      // The finger turned out to scroll the page.
      onPointerCancel: () => setSpot(undefined),
      onFocus: ({ target }: FocusEvent) => {
        const { point } = (target as HTMLElement).dataset;
        if (point === undefined) return;
        setStop(Number(point));
        setSpot(Number(point));
      },
      onBlur: () => setSpot(undefined),
      onKeyDown: (event: KeyboardEvent) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "Escape") setSpot(undefined);
        const moves: Record<string, number> = {
          ArrowLeft: current - 1,
          ArrowRight: current + 1,
          ArrowUp: current - perRow,
          ArrowDown: current + perRow,
          Home: 0,
          End: count - 1,
        };
        if (!(event.key in moves)) return;
        event.preventDefault();
        const next = moves[event.key];
        if (next < 0 || next >= count) return;
        event.currentTarget.querySelector<HTMLElement>(`[data-point="${next}"]`)?.focus();
      },
    },
    /** For each point. The words are for screen readers. */
    point: (i: number, words: string) => ({
      "data-point": i,
      role: "img",
      "aria-label": words,
      tabIndex: i === current ? 0 : -1,
    }),
  };
}

export interface ChartLegendProps {
  items: readonly { name: string; color: ChartColor }[];
  /** "line" is for whatever is drawn as a line. */
  mark?: "block" | "line";
  className?: string;
}

/** Says which color is what. */
export function ChartLegend({ items, mark = "block", className }: ChartLegendProps) {
  return (
    <ul className={cn("flex flex-wrap gap-x-5 gap-y-1.5 text-sm font-semibold", className)}>
      {items.map(({ name, color }) => (
        <li key={name} className="flex items-center gap-2">
          <span
            aria-hidden
            style={{ background: colorOf(color) }}
            className={cn(
              "shrink-0 forced-color-adjust-none",
              mark === "line" ? "h-1 w-4 rounded-full" : "size-3 rounded-[32%]",
            )}
          />
          {name}
        </li>
      ))}
    </ul>
  );
}

/** Stands in for a drawing that is still loading. */
export function ChartWaiting({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("animate-pulse rounded-2xl bg-muted motion-reduce:animate-none", className)}
    />
  );
}

/** How far to the right a point is, from 0 to 1. */
export const placeOf = (i: number, count: number, isEdgeToEdge?: boolean) =>
  isEdgeToEdge && count > 1 ? i / (count - 1) : (i + 0.5) / count;

export interface ChartStripsProps {
  points: ReturnType<typeof useChartPoints>;
  /** Says each point in words, for screen readers. */
  words: readonly string[];
  /** The id of what the chart is called. */
  labelledBy: string;
  isEdgeToEdge?: boolean;
}

/** What the mouse, a finger and the keyboard meet: a strip for each point, as high as the drawing. */
export function ChartStrips({ points, words, labelledBy, isEdgeToEdge }: ChartStripsProps) {
  return (
    <div
      {...points.area}
      aria-labelledby={labelledBy}
      className="absolute inset-0 flex touch-pan-y select-none"
    >
      {words.map((text, i) => (
        <div
          key={i}
          {...points.point(i, text)}
          style={{ flexGrow: isEdgeToEdge && (i === 0 || i === words.length - 1) ? 1 : 2 }}
          // The bubble shows where the keyboard is. An outline would show on all of them in high contrast.
          className="basis-0 outline-none"
        />
      ))}
    </div>
  );
}

export interface ChartSpotProps {
  /** How far to the right, from 0 to 1. */
  x: number;
  /** How far up, from 0 to 1. */
  y: number;
  /** Usually a ChartBubble. */
  children: ReactNode;
}

/** Slides to whatever is pointed at. */
export function ChartSpot({ x, y, children }: ChartSpotProps) {
  return (
    <div
      aria-hidden
      style={{ left: `${round(x * 100)}%`, bottom: `${round(y * 100)}%` }}
      className="pointer-events-none absolute z-20 size-4 -translate-x-1/2 translate-y-1/2 transition-[left,bottom] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
    >
      {children}
    </div>
  );
}
