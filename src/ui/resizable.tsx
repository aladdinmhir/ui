"use client";

import { useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cn } from "cn";
import { scrollClassName } from "@/components/ui/scroll";

export interface ResizableProps {
  /** What people change with the line, such as "Width of the file list". Screen readers say it. */
  label: string;
  /** Two parts, next to each other or on top of each other. */
  children: [ReactNode, ReactNode];
  orientation?: "horizontal" | "vertical";
  /** How much of the room the first part gets, in percent. */
  defaultSize?: number;
  /** The first part never gets smaller than this, in percent. */
  min?: number;
  /** The first part never gets larger than this, in percent. */
  max?: number;
  /** Runs with every change. Save it, and give it back as `defaultSize` the next time. */
  onSizeChange?: (size: number) => void;
  /** Give it a height. */
  className?: string;
}

/** Two parts with a line between them. People drag it, or move it with the arrow keys. */
export function Resizable({
  label,
  children: [first, second],
  orientation = "horizontal",
  defaultSize = 50,
  min = 20,
  max = 80,
  onSizeChange,
  className,
}: ResizableProps) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(defaultSize);
  const [isDragging, setIsDragging] = useState(false);
  const isRow = orientation === "horizontal";
  const isRtl = () => getComputedStyle(box.current!).direction === "rtl";

  function change(next: number) {
    const size = Math.min(Math.max(next, min), max);
    setSize(size);
    onSizeChange?.(size);
  }

  function drag({ clientX, clientY }: PointerEvent) {
    const { left, right, top, width, height } = box.current!.getBoundingClientRect();
    const share = isRow ? (isRtl() ? right - clientX : clientX - left) / width : (clientY - top) / height;
    change(share * 100);
  }

  function moveWithKeys(event: KeyboardEvent) {
    const step = event.shiftKey ? 10 : 2;
    const forward = isRow && isRtl() ? -step : step;
    const next = {
      [isRow ? "ArrowRight" : "ArrowDown"]: size + forward,
      [isRow ? "ArrowLeft" : "ArrowUp"]: size - forward,
      Home: min,
      End: max,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    change(next);
  }

  return (
    <div
      ref={box}
      className={cn("flex w-full overflow-hidden", !isRow && "flex-col", isDragging && "select-none", className)}
    >
      <div id={id} style={{ flexBasis: `${size}%` }} className={cn(scrollClassName, "min-h-0 min-w-0 shrink-0")}>
        {first}
      </div>
      <div
        role="separator"
        tabIndex={0}
        aria-label={label}
        aria-controls={id}
        aria-orientation={isRow ? "vertical" : "horizontal"}
        aria-valuenow={Math.round(size)}
        aria-valuemin={min}
        aria-valuemax={max}
        onKeyDown={moveWithKeys}
        onDoubleClick={() => change(defaultSize)}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          setIsDragging(true);
        }}
        onPointerMove={(event) => isDragging && drag(event)}
        onLostPointerCapture={() => setIsDragging(false)}
        // Fingers move the line, and not the `Drawer` it may be in.
        data-base-ui-swipe-ignore=""
        className={cn(
          "group/line relative z-1 shrink-0 touch-none bg-border outline-none select-none forced-colors:bg-[CanvasText]",
          // The line is thin, but the place to grab it is wide.
          "before:absolute before:content-[''] pointer-coarse:before:-inset-3",
          isRow ? "w-px cursor-col-resize before:inset-y-0 before:-inset-x-1.5" : "h-px cursor-row-resize before:inset-x-0 before:-inset-y-1.5",
        )}
      >
        <span
          className={cn(
            "absolute top-1/2 left-1/2 -translate-1/2 rounded-full border border-border bg-background transition-[background-color,border-color,box-shadow] duration-150 group-hover/line:border-input group-hover/line:bg-input group-focus-visible/line:border-ring group-focus-visible/line:bg-ring group-focus-visible/line:outline-hidden group-focus-visible/line:ring-3 group-focus-visible/line:ring-ring/25 forced-colors:bg-[ButtonText]! motion-reduce:transition-none",
            isRow ? "h-8 w-1.5" : "h-1.5 w-8",
            isDragging && "border-ring! bg-ring!",
          )}
        />
      </div>
      <div className={cn(scrollClassName, "min-h-0 min-w-0 flex-1")}>{second}</div>
    </div>
  );
}
