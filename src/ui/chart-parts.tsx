"use client";

import { Fragment, useEffect, type ReactNode, type RefObject } from "react";
import { cn } from "cn";

// What our charts have in common.

/** All of them are bright enough for black text. */
export const chartColors = {
  blue: "#3d7bff",
  cyan: "#2fc3ea",
  gray: "#c3c8d4",
  green: "#1fc77e",
  orange: "#ff9533",
  pink: "#ff7ac8",
  purple: "#a578ff",
  red: "#ff5d5d",
  yellow: "#ffcf3f",
};

/** One of ours, or any CSS color, like "var(--chart-1)". */
export type ChartColor = keyof typeof chartColors | (string & {});

export const colorOf = (color: ChartColor) =>
  chartColors[color as keyof typeof chartColors] ?? color;

export interface ChartTotalProps {
  id: string;
  /** Leave it undefined while it's still loading. */
  value: string | undefined;
  /** What the number counts, like "visitors this month". */
  children: ReactNode;
  className?: string;
}

/** The big number above a chart. */
export function ChartTotal({ id, value, children, className }: ChartTotalProps) {
  return (
    <p id={id} className={cn("text-muted-foreground", className)}>
      <span className="block h-13 text-5xl leading-none font-bold tracking-tight text-foreground">
        {value ?? (
          <span className="block h-10 w-24 animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
        )}
      </span>{" "}
      {children}
    </p>
  );
}

export interface ChartBubbleProps {
  value: string;
  children?: ReactNode;
  /** When there are several numbers in one spot, each gets a line. */
  rows?: readonly { name: string; value: string; color: ChartColor }[];
  /**
   * How far to the right the spot is, from 0 to 1. At the sides, the bubble leans to the middle,
   * so it doesn't stick out of the chart.
   */
  share?: number;
}

/** Says what's under the mouse, a finger or the keyboard. It sits on top of the box that it's in. */
export function ChartBubble({ value, children, rows, share = 0.5 }: ChartBubbleProps) {
  return (
    <>
      <div
        style={{ translate: `calc(${share * -100}% + ${share * 20 - 10}px)` }}
        className="absolute bottom-full left-1/2 mb-2 w-max max-w-56 transition-[translate] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
      >
        <div className="origin-bottom rounded-lg bg-primary px-2.5 py-1.5 text-xs text-primary-foreground shadow-lg forced-colors:border transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.3,1.4,0.5,1)] motion-reduce:transition-none starting:scale-90 starting:opacity-0">
          <span className="block text-sm font-semibold">{value}</span>
          <span className="opacity-75">{children}</span>
          {rows && (
            <span className="mt-1 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-0.5">
              {rows.map(({ name, value, color }) => (
                <Fragment key={name}>
                  <span
                    style={{ background: colorOf(color) }}
                    className="size-2.5 rounded-[32%] forced-color-adjust-none"
                  />
                  <span className="opacity-75">{name}</span>
                  <span className="pl-2 text-right font-semibold tabular-nums">{value}</span>
                </Fragment>
              ))}
            </span>
          )}
        </div>
      </div>
      <span className="absolute bottom-full left-1/2 mb-[3px] size-2.5 -translate-x-1/2 rotate-45 rounded-[0.125rem] bg-primary" />
    </>
  );
}

/** After a tap, no mouse leaves the chart. So the bubble stays until the next tap somewhere else. */
export function useTapElsewhere(
  chart: RefObject<HTMLElement | null>,
  clear: (nothing: undefined) => void,
) {
  useEffect(() => {
    const onPointerDown = (event: Event) => {
      if (!chart.current?.contains(event.target as Node)) clear(undefined);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [chart, clear]);
}
