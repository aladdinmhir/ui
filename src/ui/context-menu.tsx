"use client";

import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu";
import { cn } from "cn";
import { scrollClassName } from "@/components/ui/scroll";

/**
 * A menu that opens with a right click, or when a finger rests on something. Nobody can see that
 * it's there, so everything in it also needs a button somewhere.
 */
export const ContextMenu = ContextMenuPrimitive.Root;

export type ContextMenuTriggerProps = Omit<ContextMenuPrimitive.Trigger.Props, "className"> & {
  className?: string;
};

/** What people right-click on. With `render` it's an element of yours, and there is no box around it. */
export function ContextMenuTrigger({ className, ...props }: ContextMenuTriggerProps) {
  return (
    <ContextMenuPrimitive.Trigger
      // On phones, holding a finger on text would pick the text.
      className={cn("[-webkit-touch-callout:none] pointer-coarse:select-none", className)}
      {...props}
    />
  );
}

export type ContextMenuContentProps = Omit<ContextMenuPrimitive.Popup.Props, "className" | "render"> & {
  className?: string;
};

/** The list that opens where the mouse is. It takes the same items as `Menu`. */
export function ContextMenuContent({ className, ...props }: ContextMenuContentProps) {
  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Positioner collisionPadding={8} className="z-50 outline-none">
        <ContextMenuPrimitive.Popup
          className={cn(
            scrollClassName,
            "max-h-(--available-height) min-w-48 origin-(--transform-origin) scroll-py-1 overscroll-contain rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg outline-none",
            // Phones have no keys to press.
            "pointer-coarse:[&_kbd]:hidden",
            "transition-[opacity,scale] duration-150 ease-out data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none",
            className,
          )}
          {...props}
        />
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPrimitive.Portal>
  );
}
