"use client";

import type { ReactNode } from "react";
import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import { cn } from "cn";
import type { AccessibleName } from "@/components/ui/field-parts";

export type ProgressRingProps = Omit<
  ProgressPrimitive.Root.Props,
  "children" | "className" | "render" | "aria-label"
> &
  AccessibleName & {
    /** How far it is, from 0 to `max`, which is 100. `null` while you can't tell. */
    value: number | null;
    /** Shown in the middle. Without it, that's the number, and a check mark once it's done. */
    children?: ReactNode;
    /** Classes for the ring, like `size-24` for a larger one. */
    ringClassName?: string;
    className?: string;
  };

/** Shows how far something is, in a place too small for a bar. */
export function ProgressRing({ label, children, ringClassName, className, ...props }: ProgressRingProps) {
  const { value, min = 0, max = 100 } = props;
  const share = value === null ? 0.25 : Math.min(Math.max((value - min) / (max - min), 0), 1);

  return (
    <ProgressPrimitive.Root
      className={cn("group/ring inline-flex flex-col items-center gap-2 text-sm text-foreground", className)}
      {...props}
    >
      <span className={cn("relative grid size-14 place-items-center", ringClassName)}>
        <svg
          aria-hidden
          viewBox="0 0 48 48"
          fill="none"
          strokeWidth="5"
          className={cn("absolute inset-0 size-full -rotate-90", value === null && "animate-spin motion-reduce:animate-none")}
        >
          <circle cx="24" cy="24" r="21" className="stroke-secondary forced-colors:stroke-[GrayText]" />
          <circle
            cx="24"
            cy="24"
            r="21"
            pathLength="100"
            strokeLinecap="round"
            // At zero, the round ends would still show as a dot.
            style={{ strokeDasharray: `${share * 100} 100`, opacity: share ? 1 : 0 }}
            className="stroke-primary transition-[stroke-dasharray] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] forced-colors:stroke-[Highlight] motion-reduce:transition-none"
          />
        </svg>
        <span className="relative grid place-items-center text-[0.8125rem] font-bold tabular-nums *:col-start-1 *:row-start-1">
          {children ??
            (value !== null && (
              <>
                <ProgressPrimitive.Value className="transition-opacity duration-150 group-data-complete/ring:opacity-0 motion-reduce:transition-none" />
                <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-5">
                  <path
                    d="m3.5 8.5 3 3 6-7"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    pathLength="1"
                    strokeDasharray="1 2"
                    className="transition-[stroke-dashoffset] delay-200 duration-300 ease-out [stroke-dashoffset:1.1] group-data-complete/ring:[stroke-dashoffset:0] motion-reduce:transition-none"
                  />
                </svg>
              </>
            ))}
        </span>
      </span>
      {label != null && <ProgressPrimitive.Label className="font-semibold">{label}</ProgressPrimitive.Label>}
    </ProgressPrimitive.Root>
  );
}
