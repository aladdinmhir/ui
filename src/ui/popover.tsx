"use client";

import type { ReactNode } from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { cn } from "cn";
import { scrollClassName } from "@/components/ui/scroll";

/** Holds the open state. Works on its own, or pass `open` and `onOpenChange`. */
export const Popover = PopoverPrimitive.Root;

/** Opens the popover. `<PopoverTrigger render={<Button />}>Filters</PopoverTrigger>` */
export const PopoverTrigger = PopoverPrimitive.Trigger;

/** Closes the popover. `<PopoverClose render={<Button />}>Done</PopoverClose>` */
export const PopoverClose = PopoverPrimitive.Close;

export type PopoverContentProps = Omit<
  PopoverPrimitive.Popup.Props,
  "className" | "title" | "render" | "aria-label"
> &
  Pick<PopoverPrimitive.Positioner.Props, "side" | "align"> & {
    /** One sentence under the title. */
    description?: ReactNode;
    className?: string;
  } & (
    | { title: ReactNode; "aria-label"?: never }
    /** Without a title in view, screen readers still need a name for it. */
    | { title?: never; "aria-label": string }
  );

/** The box that opens next to its trigger. */
export function PopoverContent({
  title,
  description,
  side = "bottom",
  align = "center",
  className,
  children,
  ...props
}: PopoverContentProps) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={6}
        collisionPadding={8}
        className="z-50 outline-none"
      >
        <PopoverPrimitive.Popup
          className={cn(
            scrollClassName,
            "max-h-(--available-height) w-80 max-w-(--available-width) origin-(--transform-origin) overscroll-contain rounded-xl border border-border bg-popover p-4 text-sm text-popover-foreground shadow-lg outline-none",
            "transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none",
            className,
          )}
          {...props}
        >
          {title != null && (
            <PopoverPrimitive.Title className="text-base leading-snug font-bold tracking-tight">
              {title}
            </PopoverPrimitive.Title>
          )}
          {description != null && (
            <PopoverPrimitive.Description className="mt-1 text-pretty text-muted-foreground">
              {description}
            </PopoverPrimitive.Description>
          )}
          {children != null && <div className={cn((title ?? description) != null && "mt-4")}>{children}</div>}
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}
