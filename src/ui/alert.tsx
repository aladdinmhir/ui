"use client";

import { useRef, useState, type ReactNode } from "react";
import { cn } from "cn";
import { ToneIcon, type Tone } from "@/components/ui/tone-icon";

export interface AlertProps {
  /** Picks the color and the shape of the icon. */
  tone?: Tone;
  /** What it's about, in a few words. */
  title: ReactNode;
  /** One or two sentences that say what it means and what to do. */
  children?: ReactNode;
  /** A small button or link next to the text. */
  action?: ReactNode;
  /** Adds a close button. Runs when the message is gone. */
  onDismiss?: () => void;
  /** Name of the close button. Translate it with the rest of your app. */
  closeLabel?: string;
  className?: string;
}

/** A message that stays on the page, right where it matters. */
export function Alert({
  tone = "info",
  title,
  children,
  action,
  onDismiss,
  closeLabel = "Dismiss",
  className,
}: AlertProps) {
  const box = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  const isLeaving = useRef(false);

  /** Folds up, so whatever is below doesn't jump. */
  async function dismiss() {
    if (isLeaving.current) return;
    isLeaving.current = true;
    const { height } = getComputedStyle(box.current!);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      await box.current!.animate(
        [
          { height, opacity: 1, overflow: "clip" },
          { height: 0, paddingBlock: 0, borderBlockWidth: 0, opacity: 0, overflow: "clip" },
        ],
        { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      ).finished;
    }
    setGone(true);
    onDismiss?.();
  }

  if (gone) return null;

  return (
    <div
      ref={box}
      // Something that went wrong is announced right away, the rest when there is a pause.
      role={tone === "danger" ? "alert" : "status"}
      className={cn(
        "flex w-full gap-3 rounded-xl border border-border bg-card p-4 text-sm text-card-foreground",
        className,
      )}
    >
      <ToneIcon tone={tone} />
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-3">
        <div className="min-w-0 flex-[1_1_14rem]">
          <p className="pt-0.5 font-semibold">{title}</p>
          {children != null && <div className="mt-0.5 text-pretty text-muted-foreground">{children}</div>}
        </div>
        {action}
      </div>
      {onDismiss && (
        <button
          type="button"
          aria-label={closeLabel}
          onClick={dismiss}
          className="-mt-1 -mr-1 grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors focus-visible:outline-hidden hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
        >
          <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-4">
            <path d="m4 4 8 8m0-8-8 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </div>
  );
}
