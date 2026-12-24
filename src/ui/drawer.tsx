"use client";

import { createContext, useContext, type ReactNode } from "react";
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer";
import { cn } from "cn";
import { scrollClassName } from "@/components/ui/scroll";

export type DrawerSide = "right" | "left" | "bottom";

const Side = createContext<DrawerSide>("right");

export type DrawerProps = Omit<DrawerPrimitive.Root.Props, "swipeDirection" | "snapPoints"> & {
  /** Where it comes from. Swiping it back that way closes it. */
  side?: DrawerSide;
};

/** Holds the open state. Works on its own, or pass `open` and `onOpenChange`. */
export function Drawer({ side = "right", ...props }: DrawerProps) {
  return (
    <Side.Provider value={side}>
      <DrawerPrimitive.Root swipeDirection={side === "bottom" ? "down" : side} {...props} />
    </Side.Provider>
  );
}

/** Opens the drawer. `<DrawerTrigger render={<Button />}>Filters</DrawerTrigger>` */
export const DrawerTrigger = DrawerPrimitive.Trigger;

/** Closes the drawer. `<DrawerClose render={<Button />}>Cancel</DrawerClose>` */
export const DrawerClose = DrawerPrimitive.Close;

/** Lets people scroll long text with the keyboard, which can't reach a box without controls. */
function makeScrollable(body: HTMLDivElement | null) {
  if (!body) return;
  const overflows = body.scrollHeight > body.clientHeight;
  const hasControls = body.querySelector("a[href], button, input, select, textarea, [tabindex]");
  if (overflows && !hasControls) body.tabIndex = 0;
  else body.removeAttribute("tabindex");
}

/** It floats a little away from the edges. `--away` is how far it has to go to be out of sight. */
const sides: Record<DrawerSide, string> = {
  right:
    "mr-3 ml-auto h-[calc(100%-1.5rem)] w-[calc(100%-3.5rem)] max-w-md self-center [--away:calc(100%+1rem)] [transform:translateX(var(--drawer-swipe-movement-x))] data-ending-style:[transform:translateX(var(--away))] data-starting-style:[transform:translateX(var(--away))]",
  left: "mr-auto ml-3 h-[calc(100%-1.5rem)] w-[calc(100%-3.5rem)] max-w-md self-center [--away:calc(-100%-1rem)] [transform:translateX(var(--drawer-swipe-movement-x))] data-ending-style:[transform:translateX(var(--away))] data-starting-style:[transform:translateX(var(--away))]",
  bottom:
    "mx-auto mb-3 max-h-[85%] w-[calc(100%-1.5rem)] max-w-lg self-end [--away:calc(100%+1rem)] [transform:translateY(var(--drawer-swipe-movement-y))] data-ending-style:[transform:translateY(var(--away))] data-starting-style:[transform:translateY(var(--away))]",
};

export interface DrawerContentProps {
  /** Heading of the drawer. Screen readers announce it when the drawer opens. */
  title: ReactNode;
  /** One or two sentences under the title. */
  description?: ReactNode;
  /** Buttons at the bottom, main action last. Stays visible while the body scrolls. */
  footer?: ReactNode;
  /** Name of the corner close button. Translate it with the rest of your app. */
  closeLabel?: string;
  className?: string;
  children?: ReactNode;
}

/** The panel itself, with its backdrop, heading and close button. */
export function DrawerContent({
  title,
  description,
  footer,
  closeLabel = "Close",
  className,
  children,
}: DrawerContentProps) {
  const side = useContext(Side);

  return (
    <DrawerPrimitive.Portal>
      <DrawerPrimitive.Backdrop className="fixed inset-0 z-50 bg-black opacity-[calc(var(--dim)*(1-var(--drawer-swipe-progress)))] transition-opacity duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] [--dim:0.4] data-ending-style:opacity-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-starting-style:opacity-0 data-swiping:duration-0 motion-reduce:transition-none supports-[-webkit-touch-callout:none]:absolute dark:[--dim:0.6]" />
      <DrawerPrimitive.Viewport className="fixed inset-0 z-50 flex overflow-hidden">
        <DrawerPrimitive.Popup
          className={cn(
            "relative flex touch-auto flex-col overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-xl outline-none",
            "transition-transform duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-swiping:duration-0 data-swiping:select-none motion-reduce:transition-none",
            sides[side],
            className,
          )}
        >
          {side === "bottom" && (
            // Shows that it can be pulled down.
            <span aria-hidden className="absolute top-2 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-foreground/20" />
          )}
          <DrawerPrimitive.Content className="flex min-h-0 flex-1 flex-col">
            <div className="flex flex-col gap-1.5 p-6 pr-14">
              <DrawerPrimitive.Title className="text-lg leading-snug font-bold tracking-tight">
                {title}
              </DrawerPrimitive.Title>
              {description != null && (
                <DrawerPrimitive.Description className="text-sm text-pretty text-muted-foreground">
                  {description}
                </DrawerPrimitive.Description>
              )}
            </div>
            {children != null && (
              <div
                ref={makeScrollable}
                className={cn(
                  scrollClassName,
                  "min-h-0 flex-1 overscroll-contain px-6 pt-1 pb-6 text-sm focus-visible:outline-hidden focus-visible:-outline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                )}
              >
                {children}
              </div>
            )}
            {footer != null && (
              <div className="mt-auto flex flex-col-reverse gap-2 border-t border-border bg-muted/50 px-6 py-4 sm:flex-row sm:justify-end">
                {footer}
              </div>
            )}
          </DrawerPrimitive.Content>
          {/* Last in the DOM, so focus lands on the content first. */}
          <DrawerPrimitive.Close
            aria-label={closeLabel}
            className="absolute top-4 right-4 grid size-8 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors focus-visible:outline-hidden hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          >
            <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-4">
              <path d="m4 4 8 8m0-8-8 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </DrawerPrimitive.Close>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPrimitive.Portal>
  );
}
