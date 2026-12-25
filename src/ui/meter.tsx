"use client";

import type { ReactNode } from "react";
import { Meter as MeterPrimitive } from "@base-ui/react/meter";
import { cn } from "cn";
import type { AccessibleName } from "@/components/ui/field-parts";

export interface MeterPart {
  /** What it is, like "Photos". */
  label: string;
  value: number;
  /** Any CSS color, like "var(--chart-1)". Without it, every part is a shade of the text color. */
  color?: string;
}

export type MeterProps = AccessibleName & {
  /** One number, or the parts that make it up, with the largest first. */
  value: number | readonly MeterPart[];
  /** How much there is in total. */
  max: number;
  /** How the numbers are written, like `{ style: "unit", unit: "gigabyte" }`. */
  format?: Intl.NumberFormatOptions;
  /** The language of the numbers, like "de". */
  locale?: string;
  /** What the text at the end says. Translate it with the rest of your app. */
  text?: (used: string, max: string) => string;
  /** From this share on, it counts as almost full, and the bar turns red. */
  warnAt?: number;
  /** Shown under the bar when it's almost full. Say what people can do about it. */
  warning?: ReactNode;
  className?: string;
};

/** The first part is the darkest. From the fifth on, they share the lightest one. */
const shades = ["100%", "68%", "44%", "26%"];
const colorOf = ({ color }: MeterPart, index: number) =>
  color ?? `color-mix(in oklab, var(--foreground) ${shades[index] ?? shades.at(-1)}, var(--background))`;

/** Shows how much of something is used up, and by what. */
export function Meter({
  label,
  "aria-label": ariaLabel,
  value,
  max,
  format,
  locale = "en",
  text = (used, max) => `${used} of ${max}`,
  warnAt = 0.9,
  warning,
  className,
}: MeterProps) {
  const parts = typeof value === "number" ? [] : value.filter((part) => part.value > 0);
  const used = typeof value === "number" ? value : parts.reduce((sum, part) => sum + part.value, 0);
  const isFull = used >= max * warnAt;

  const { format: write } = new Intl.NumberFormat(locale, format);
  const total = text(write(used), write(max));
  const widthOf = (amount: number) => `${(amount / Math.max(max, used)) * 100}%`;

  return (
    <div className={cn("flex w-full flex-col gap-2 text-sm text-foreground", className)}>
      <MeterPrimitive.Root
        value={Math.min(used, max)}
        max={max}
        aria-label={ariaLabel}
        getAriaValueText={() => total}
        className="flex flex-col gap-2"
      >
        {label != null && (
          <div className="flex items-baseline justify-between gap-4">
            <MeterPrimitive.Label className="font-semibold">{label}</MeterPrimitive.Label>
            <span className="text-muted-foreground tabular-nums">{total}</span>
          </div>
        )}
        {/* The gaps between the parts are the background, so two of them never touch. */}
        <MeterPrimitive.Track className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">
          {(parts.length ? parts : [{ label: "", value: used }]).map((part, index) => (
            <span
              key={part.label}
              style={{
                width: widthOf(part.value),
                backgroundColor: isFull && !parts.length ? "var(--destructive)" : colorOf(part, index),
              }}
              className="h-full shrink rounded-[0.125rem] transition-[width,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] first:rounded-s-full forced-colors:border forced-colors:bg-[Highlight]! motion-reduce:transition-none"
            />
          ))}
          {used < max && (
            <span className="h-full flex-1 rounded-[0.125rem] rounded-e-full bg-secondary forced-colors:border" />
          )}
        </MeterPrimitive.Track>
      </MeterPrimitive.Root>
      {/* Outside of the meter, because screen readers take that as a single number. */}
      {parts.length > 0 && (
        <ul className="flex flex-wrap gap-x-5 gap-y-1">
          {parts.map((part, index) => (
            <li key={part.label} className="flex items-center gap-2">
              <span
                aria-hidden
                style={{ backgroundColor: colorOf(part, index) }}
                className="size-2.5 rounded-[0.1875rem] forced-colors:hidden"
              />
              {part.label}
              <span className="text-muted-foreground tabular-nums">{write(part.value)}</span>
            </li>
          ))}
        </ul>
      )}
      {isFull && warning != null && (
        <p className="flex items-start gap-1.5 font-medium text-destructive">
          <svg aria-hidden viewBox="0 0 16 16" fill="none" className="mt-0.5 size-4 shrink-0">
            <path
              d="M8 6v3m0 2.25v.01M8 2.25 14 13H2L8 2.25Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {warning}
        </p>
      )}
    </div>
  );
}
