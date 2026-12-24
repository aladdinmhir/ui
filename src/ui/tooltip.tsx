"use client";

import type { ReactElement, ReactNode } from "react";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { Keys } from "@/components/ui/keys";

/**
 * Put it around a toolbar, or around your whole app. After the first tooltip, the ones next to
 * it show up right away.
 */
export const TooltipProvider = TooltipPrimitive.Provider;

export interface TooltipProps {
  /** A few words. Phones never show them, so nobody should need them. */
  content: ReactNode;
  /** The keys that do the same, like "Mod B". */
  shortcut?: string;
  /** The button or link it belongs to. It needs a name of its own, such as `aria-label`. */
  children: ReactElement;
  side?: "top" | "bottom" | "left" | "right";
  /** How long the mouse has to rest on it, in milliseconds. */
  delay?: number;
  disabled?: boolean;
}

/** A short hint that shows up while the mouse or the keyboard is on something. */
export function Tooltip({ content, shortcut, children, side = "top", delay = 400, disabled }: TooltipProps) {
  return (
    <TooltipPrimitive.Root disabled={disabled}>
      <TooltipPrimitive.Trigger delay={delay} render={children} />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner side={side} sideOffset={9} collisionPadding={8} className="z-50">
          <TooltipPrimitive.Popup className="flex max-w-64 origin-(--transform-origin) items-center gap-2 rounded-lg bg-primary px-2.5 py-1.5 text-xs font-semibold text-pretty text-primary-foreground shadow-lg forced-colors:border transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.3,1.4,0.5,1)] data-ending-style:scale-90 data-ending-style:opacity-0 data-instant:transition-none data-starting-style:scale-90 data-starting-style:opacity-0 motion-reduce:transition-none">
            <TooltipPrimitive.Arrow className="size-2.5 rotate-45 rounded-[0.125rem] bg-primary data-[side=bottom]:-top-1 data-[side=left]:-right-1 data-[side=right]:-left-1 data-[side=top]:-bottom-1" />
            <span className="relative">{content}</span>
            {shortcut && <Keys keys={shortcut} className="-mr-1" />}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}
