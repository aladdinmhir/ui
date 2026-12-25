"use client";

import { useId, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "cn";
import { useTapElsewhere } from "@/components/ui/chart-parts";

export interface StatPoint {
  /** When it was, like "March". */
  label: string;
  value: number;
}

export interface StatProps {
  /** What the number counts, like "New customers". */
  label: ReactNode;
  value: number;
  /** How the numbers are written, like `{ style: "currency", currency: "EUR" }`. */
  format?: Intl.NumberFormatOptions;
  /** The language of the numbers, like "de". */
  locale?: string;
  /** How much it changed. 0.12 is 12% more, -0.05 is 5% less. */
  change?: number;
  /** What it changed from, like "since last month". */
  changeText?: ReactNode;
  /** Which way is good news. For returns or costs, that's `down`. */
  goodWhen?: "up" | "down";
  /** The numbers over time, with the oldest first. They become a line. */
  history?: readonly StatPoint[];
  /** Comes after the label to name the line for screen readers, like "Sales over time". */
  historyLabel?: string;
  className?: string;
}

/** One number that matters, how it changed, and how it got there. */
export function Stat({
  label,
  value,
  format,
  locale = "en",
  change,
  changeText,
  goodWhen = "up",
  history = [],
  historyLabel = "over time",
  className,
}: StatProps) {
  const id = useId();
  /** The place in the history that the mouse, a finger or the keyboard is on. */
  const [spot, setSpot] = useState<number>();
  const point = spot === undefined ? undefined : history[spot];
  const { format: write } = new Intl.NumberFormat(locale, format);
  const percent = new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 1,
    signDisplay: "exceptZero",
  });
  const isGood = change !== undefined && change > 0 === (goodWhen === "up");

  return (
    <div className={cn("w-full text-sm text-foreground", className)}>
      <p id={id} className="font-medium text-muted-foreground">
        {label}
      </p>
      <p className="mt-1.5 text-3xl leading-none font-bold tracking-tight whitespace-nowrap">
        {write(point?.value ?? value)}
      </p>
      <p className="mt-2.5 grid min-h-5 text-muted-foreground *:col-start-1 *:row-start-1">
        {/* It keeps its room while something else is shown. The line below must never move under the mouse. */}
        <span className={cn("flex flex-wrap items-center gap-x-1.5", point && "invisible")}>
          {change !== undefined && (
            <span
              className={cn(
                "inline-flex items-center gap-1 font-semibold tabular-nums",
                change === 0 ? "text-foreground" : isGood ? "text-[#006c10] dark:text-[#4ccb5f]" : "text-destructive",
              )}
            >
              {change !== 0 && (
                <svg aria-hidden viewBox="0 0 10 10" fill="none" className={cn("size-2.5", change < 0 && "rotate-90")}>
                  <path d="m1.25 8.75 7.5-7.5m-5.5 0h5.5v5.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
              {percent.format(change)}
            </span>
          )}
          {changeText}
        </span>
        {point && <span>{point.label}</span>}
      </p>
      {history.length > 1 && (
        <Line
          labelId={id}
          label={historyLabel}
          history={history}
          write={write}
          spot={point && spot}
          onSpotChange={setSpot}
        />
      )}
    </div>
  );
}

interface LineProps {
  labelId: string;
  label: string;
  history: readonly StatPoint[];
  write: (value: number) => string;
  spot?: number;
  onSpotChange: (spot: number | undefined) => void;
}

/** Its dot is on the last point, and goes wherever someone points. */
function Line({ labelId, label, history, write, spot, onSpotChange }: LineProps) {
  const box = useRef<HTMLDivElement>(null);
  useTapElsewhere(box, onSpotChange);

  const values = history.map(({ value }) => value);
  const [low, high] = [Math.min(...values), Math.max(...values)];
  const end = history.length - 1;
  /** Where each point is, from 0 to 100. A number that never changes runs through the middle. */
  const places = values.map((value, index) => ({
    x: (index / end) * 100,
    y: high === low ? 50 : ((high - value) / (high - low)) * 100,
  }));
  const line = places.map(({ x, y }) => `${x},${y}`).join(" ");
  const current = spot ?? end;

  function pointTo({ clientX, currentTarget }: PointerEvent<HTMLElement>) {
    const { left, width } = currentTarget.getBoundingClientRect();
    const share = Math.min(Math.max((clientX - left) / width, 0), 1);
    onSpotChange(Math.round(share * end));
  }

  return (
    <div
      ref={box}
      onPointerMove={pointTo}
      onPointerDown={pointTo}
      // A finger has to leave the glass, so what it pointed at stays until the next tap somewhere else.
      onPointerLeave={({ pointerType }) => pointerType !== "touch" && onSpotChange(undefined)}
      // The finger turned out to scroll the page.
      onPointerCancel={() => onSpotChange(undefined)}
      className="relative me-1 mt-3 h-16 touch-pan-y rounded-xs py-2 outline-offset-6 outline-ring has-[:focus-visible]:outline-2"
    >
      {/* Nobody sees it. It lets the arrow keys and screen readers go through the points. */}
      <input
        type="range"
        dir="ltr"
        id={`${labelId}-line`}
        aria-label={label}
        aria-labelledby={`${labelId} ${labelId}-line`}
        aria-valuetext={`${write(history[current].value)}, ${history[current].label}`}
        max={end}
        value={current}
        onChange={({ currentTarget }) => onSpotChange(Number(currentTarget.value))}
        onBlur={() => onSpotChange(undefined)}
        className="pointer-events-none absolute inset-0 size-full opacity-0"
      />
      <div aria-hidden className="relative size-full">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full [mask-image:linear-gradient(#000,transparent)] forced-colors:hidden"
        >
          <polygon points={`0,100 ${line} 100,100`} className="fill-foreground/8" />
        </svg>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" className="absolute inset-0 size-full overflow-visible">
          <polyline
            points={line}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className="stroke-input forced-colors:stroke-[CanvasText]"
          />
        </svg>
        <span
          style={{ left: `${places[current].x}%`, top: `${places[current].y}%` }}
          className="absolute size-2.5 -translate-1/2 rounded-full bg-primary forced-colors:bg-[Highlight]"
        />
      </div>
    </div>
  );
}
