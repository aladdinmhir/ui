"use client";

import type { ReactNode } from "react";
import { cn } from "cn";

export interface Step {
  label: string;
  /** A short line under the label. Only the vertical one shows it. */
  description?: ReactNode;
}

export interface StepperProps {
  steps: readonly Step[];
  /** The step people are on. The first one is 1. One more than there are means that all are done. */
  step: number;
  /** Lets people go back to a step they did. */
  onStepChange?: (step: number) => void;
  orientation?: "horizontal" | "vertical";
  /** Names the list for screen readers. */
  label?: string;
  /** What screen readers say after a step that is done. Translate it with the rest of your app. */
  doneLabel?: string;
  className?: string;
}

/** Shows where people are in something with a few steps. When it gets narrow, only the current one keeps its name. */
export function Stepper({
  steps,
  step: current,
  onStepChange,
  orientation = "horizontal",
  label = "Progress",
  doneLabel = "done",
  className,
}: StepperProps) {
  const vertical = orientation === "vertical";

  return (
    <nav aria-label={label} className={cn("@container w-full text-sm", className)}>
      <ol className={cn("flex", vertical ? "flex-col" : "items-center gap-2 @lg:gap-3")}>
        {steps.map(({ label, description }, index) => {
          const number = index + 1;
          const isCurrent = number === current;
          const isDone = number < current;
          const isLast = number === steps.length;
          const canGoBack = isDone && onStepChange;
          const Row = canGoBack ? "button" : "span";

          return (
            <li
              key={number}
              aria-current={isCurrent ? "step" : undefined}
              className={cn(
                vertical
                  ? "relative pb-6 last:pb-0"
                  : "flex min-w-0 items-center gap-2 not-last:grow @lg:shrink @lg:gap-3",
                // Only a name can get shorter. The circles and the lines keep their size.
                !vertical && !isCurrent && "shrink-0",
              )}
            >
              <Row
                {...(canGoBack && { type: "button" as const, onClick: () => onStepChange(number) })}
                className={cn(
                  "group/step flex items-start gap-3 rounded-lg text-start",
                  !vertical && "min-w-0 items-center gap-2.5",
                  canGoBack &&
                    "cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                )}
              >
                <Marker number={number} isDone={isDone} isCurrent={isCurrent} />
                <span
                  className={cn(
                    "transition-colors duration-250 motion-reduce:transition-none",
                    isCurrent || isDone ? "text-foreground" : "text-muted-foreground",
                    vertical ? "flex flex-col gap-0.5 pt-1" : "min-w-0 truncate",
                    !vertical && !isCurrent && "sr-only @lg:not-sr-only @lg:truncate",
                  )}
                >
                  <span className="font-semibold whitespace-nowrap group-[button]/step:group-hover/step:underline group-[button]/step:underline-offset-4">
                    {label}
                    {isDone && <span className="sr-only">, {doneLabel}</span>}
                  </span>
                  {vertical && description != null && (
                    <span className="text-pretty text-muted-foreground">{description}</span>
                  )}
                </span>
              </Row>
              {!isLast && <Line vertical={vertical} isDone={isDone} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function Marker({ number, isDone, isCurrent }: { number: number; isDone: boolean; isCurrent: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative grid size-7 shrink-0 place-items-center rounded-full border-[1.5px] text-xs font-bold tabular-nums transition-[background-color,border-color,color] duration-250 motion-reduce:transition-none",
        isDone
          ? "border-primary bg-primary text-primary-foreground forced-color-adjust-none forced-colors:border-[Highlight] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]"
          : isCurrent
            ? "border-primary text-foreground"
            : "border-border text-muted-foreground",
      )}
    >
      <span className={cn("transition-opacity duration-150 motion-reduce:transition-none", isDone && "opacity-0")}>
        {number}
      </span>
      <svg viewBox="0 0 16 16" fill="none" className="absolute size-4">
        <path
          d="m3.5 8.5 3 3 6-7"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength="1"
          strokeDasharray="1 2"
          className={cn(
            "transition-[stroke-dashoffset] duration-250 ease-out motion-reduce:transition-none",
            isDone ? "delay-100 [stroke-dashoffset:0]" : "[stroke-dashoffset:1.1]",
          )}
        />
      </svg>
    </span>
  );
}

/** The way to the next step. It fills up when this one is done. */
function Line({ vertical, isDone }: { vertical: boolean; isDone: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "overflow-hidden rounded-full bg-border forced-colors:bg-[GrayText]",
        vertical ? "absolute start-[0.8125rem] top-8.5 bottom-1.5 w-0.5" : "h-0.5 min-w-3 flex-1",
      )}
    >
      <span
        className={cn(
          "block size-full bg-primary transition-[scale] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] forced-colors:bg-[Highlight] motion-reduce:transition-none",
          vertical ? "origin-top" : "origin-left rtl:origin-right",
          !isDone && (vertical ? "scale-y-0" : "scale-x-0"),
        )}
      />
    </span>
  );
}
