"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "cn";

export interface ActionBarProps {
  /** How many are picked. The bar shows up with the first one. */
  count: number;
  /** Unpicks them all. Runs with the cross, and with Escape while the focus is in the bar. */
  onClear: () => void;
  /** What the bar says. Translate these with the rest of your app. */
  text?: (count: number) => string;
  /** Names the bar for screen readers. */
  label?: string;
  clearLabel?: string;
  /** Buttons for what people can do with them, with `variant="ghost"` and `size="sm"`. */
  children: ReactNode;
  className?: string;
}

/**
 * Shows up when people pick something from a list, with what they can do with it. Put it right
 * under the list, in the same box. It stays in view while people scroll through the list.
 */
export function ActionBar({
  count,
  onClear,
  text = (count) => `${count} selected`,
  label = "Actions for the selected ones",
  clearLabel = "Clear the selection",
  children,
  className,
}: ActionBarProps) {
  const open = count > 0;
  const bar = useRef<HTMLDivElement>(null);
  /** Where the focus came from. It goes back there when the bar is gone. */
  const cameFrom = useRef<HTMLElement | null>(null);

  // While it leaves, it still says how many there were.
  const [shown, setShown] = useState(count);
  if (open && count !== shown) setShown(count);

  useEffect(() => {
    if (open || !cameFrom.current) return;
    const { activeElement } = document;
    if (activeElement === document.body || bar.current?.contains(activeElement)) cameFrom.current.focus();
    cameFrom.current = null;
  }, [open]);

  return (
    <div
      // Its own room under the list, so that it never covers the last one.
      className={cn(
        "@container pointer-events-none sticky bottom-3 z-20 flex h-0 items-end justify-center transition-[height] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        open && "h-15",
        className,
      )}
    >
      <span role="status" className="sr-only">
        {open && text(count)}
      </span>
      <div
        ref={bar}
        role="group"
        aria-label={label}
        inert={!open}
        onFocus={({ currentTarget, relatedTarget }) => {
          if (!currentTarget.contains(relatedTarget)) cameFrom.current = relatedTarget as HTMLElement | null;
        }}
        onKeyDown={(event) => event.key === "Escape" && onClear()}
        className={cn(
          "flex h-12 max-w-full items-center overflow-x-auto rounded-xl border border-border bg-popover px-2 text-sm text-popover-foreground shadow-lg [scrollbar-width:none] @md:gap-1",
          // On a phone everything moves closer together, so that three buttons fit.
          "@max-md:[&>button]:px-2",
          "transition-[opacity,translate,visibility] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          open ? "pointer-events-auto" : "invisible translate-y-3 opacity-0",
        )}
      >
        <button
          type="button"
          aria-label={clearLabel}
          onClick={onClear}
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors focus-visible:outline-hidden hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
        >
          <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-4">
            <path d="m4 4 8 8m0-8-8 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </button>
        <span aria-hidden className="pe-2 font-semibold whitespace-nowrap tabular-nums">
          {text(shown)}
        </span>
        <span aria-hidden className="me-1 h-5 w-px shrink-0 bg-border" />
        {children}
      </div>
    </div>
  );
}
