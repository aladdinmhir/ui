"use client";

import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import { cn } from "cn";
import type { AccessibleName } from "@/components/ui/field-parts";

/** Runs along the bar while nobody knows how long it will take. */
function run(bar: HTMLDivElement | null) {
  if (!bar || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const animation = bar.animate([{ translate: "-100%" }, { translate: "250%" }], {
    duration: 1400,
    easing: "cubic-bezier(0.65, 0, 0.35, 1)",
    iterations: Infinity,
  });
  return () => animation.cancel();
}

export type ProgressProps = Omit<
  ProgressPrimitive.Root.Props,
  "children" | "className" | "render" | "aria-label"
> &
  AccessibleName & {
    /** How far it is, from 0 to `max`, which is 100. `null` while you can't tell. */
    value: number | null;
    className?: string;
  };

/** Shows how far something is that takes a while. */
export function Progress({ label, className, ...props }: ProgressProps) {
  return (
    <ProgressPrimitive.Root
      className={cn("group/progress flex w-full flex-col gap-2", className)}
      {...props}
    >
      {label != null && (
        <div className="flex items-center justify-between gap-4 text-sm">
          <ProgressPrimitive.Label className="font-semibold text-foreground">{label}</ProgressPrimitive.Label>
          <span className="flex items-center gap-1.5 text-muted-foreground tabular-nums">
            {/* Draws itself once everything is done. */}
            <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-4 text-foreground">
              <path
                d="m3.5 8.5 3 3 6-7"
                stroke="currentColor"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength="1"
                strokeDasharray="1 2"
                className="transition-[stroke-dashoffset] delay-300 duration-300 ease-out [stroke-dashoffset:1.1] group-data-complete/progress:[stroke-dashoffset:0] motion-reduce:transition-none"
              />
            </svg>
            {props.value != null && <ProgressPrimitive.Value />}
          </span>
        </div>
      )}
      <ProgressPrimitive.Track className="h-2.5 overflow-hidden rounded-full bg-secondary forced-colors:border">
        {props.value == null ? (
          <div
            ref={run}
            className="h-full w-2/5 rounded-full bg-primary forced-colors:bg-[Highlight] motion-reduce:mx-auto motion-reduce:animate-pulse"
          />
        ) : (
          <ProgressPrimitive.Indicator className="rounded-full bg-primary forced-colors:bg-[Highlight] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" />
        )}
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  );
}
