"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { cn } from "cn";

export interface ImageCompareProps {
  /** What people compare, such as "The kitchen before and after". Screen readers say it for the handle. */
  label: string;
  /** An `<img>`, or anything else that can fill the box. */
  before: ReactNode;
  /** The same size as the first one. */
  after: ReactNode;
  /** The words in the corners. Translate them with the rest of your app. */
  beforeLabel?: ReactNode;
  afterLabel?: ReactNode;
  /** How much of the first one shows at the start, from 0 to 100. */
  defaultValue?: number;
  /** Give it the shape of your pictures, like `aspect-square`. */
  className?: string;
}

/** Two pictures in the same place, with a line between them that people move. */
export function ImageCompare({
  label,
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After",
  defaultValue = 50,
  className,
}: ImageCompareProps) {
  const [share, setShare] = useState(defaultValue);
  /** Where a finger came down, and where the line would go for it. It moves the line, or it scrolls the page. */
  const finger = useRef<{ x: number; y: number; moves?: "line" | "page"; share?: number }>({ x: 0, y: 0 });

  function change(next: number, details: SliderPrimitive.Root.ChangeEventDetails) {
    const event = details.event as Partial<PointerEvent & TouchEvent>;
    const spot = event.touches?.[0] ?? (event.pointerType === "touch" ? (event as PointerEvent) : null);
    if (spot) {
      const start = finger.current;
      const [x, y] = [Math.abs(spot.clientX - start.x), Math.abs(spot.clientY - start.y)];
      // Its first few pixels tell.
      if (!start.moves && Math.max(x, y) > 5) start.moves = x > y ? "line" : "page";
      if (!start.moves) start.share = next;
      if (start.moves !== "line") return details.cancel();
    }
    setShare(next);
  }

  return (
    <SliderPrimitive.Root
      value={share}
      onValueChange={change}
      style={{ "--rest": `${100 - share}%` } as CSSProperties}
      className={cn(
        "relative isolate aspect-3/2 w-full overflow-hidden rounded-xl select-none **:[img]:pointer-events-none **:[img]:size-full **:[img]:object-cover",
        className,
      )}
    >
      <Picture label={afterLabel} side="end" isHidden={share > 80}>
        {after}
      </Picture>
      <Picture
        label={beforeLabel}
        side="start"
        isHidden={share < 20}
        className="[clip-path:inset(0_var(--rest)_0_0)] rtl:[clip-path:inset(0_0_0_var(--rest))]"
      >
        {before}
      </Picture>
      <SliderPrimitive.Control
        // Fingers move the line, and not the `Drawer` it may be in. Up and down still scrolls the page.
        data-base-ui-swipe-ignore=""
        onPointerDown={({ clientX, clientY }) => (finger.current = { x: clientX, y: clientY })}
        // The finger went up again without moving.
        onClick={() => !finger.current.moves && finger.current.share !== undefined && setShare(finger.current.share)}
        className="absolute inset-0 cursor-ew-resize touch-pan-y"
      >
        <SliderPrimitive.Track className="size-full">
          <SliderPrimitive.Thumb aria-label={label} className="group/thumb grid h-full w-10 place-items-center outline-none">
            <span className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.12)]" />
            <span className="relative grid size-10 place-items-center rounded-full bg-white text-black shadow-md group-has-focus-visible/thumb:outline-hidden group-has-focus-visible/thumb:ring-3 group-has-focus-visible/thumb:ring-ring forced-colors:border">
              <svg aria-hidden viewBox="0 0 20 20" fill="none" className="size-5">
                <path
                  d="M7.5 6 3.5 10l4 4m5-8 4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </SliderPrimitive.Thumb>
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}

interface PictureProps {
  label: ReactNode;
  side: "start" | "end";
  /** When the line gets close, the word makes room for it. */
  isHidden: boolean;
  className?: string;
  children: ReactNode;
}

function Picture({ label, side, isHidden, className, children }: PictureProps) {
  return (
    <div className={cn("absolute inset-0 *:size-full", className)}>
      {children}
      <span
        className={cn(
          // On a picture, these colors have to work in both themes.
          "absolute bottom-3 size-auto! rounded-md bg-black/70 px-2 py-1 text-xs font-semibold text-white transition-opacity duration-150 motion-reduce:transition-none",
          side === "start" ? "start-3" : "end-3",
          isHidden && "opacity-0",
        )}
      >
        {label}
      </span>
    </div>
  );
}
