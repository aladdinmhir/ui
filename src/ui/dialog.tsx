"use client";

import type { ComponentProps, ReactNode } from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { cn } from "cn";
import { scrollClassName } from "@/components/ui/scroll";

/**
 * Lets people scroll long text with the keyboard. Text alone cannot take focus,
 * and not every browser makes a scrolling box focusable by itself.
 */
function makeScrollable(body: HTMLDivElement | null) {
  if (!body) return;
  const overflows = body.scrollHeight > body.clientHeight;
  const hasControls = body.querySelector("a[href], button, input, select, textarea, [tabindex]");
  if (overflows && !hasControls) body.tabIndex = 0;
  else body.removeAttribute("tabindex");
}

/** Holds the open state. Works on its own, or pass `open` and `onOpenChange`. */
export const Dialog = DialogPrimitive.Root;

/** Opens the dialog. `<DialogTrigger render={<Button />}>Edit</DialogTrigger>` */
export const DialogTrigger = DialogPrimitive.Trigger;

/** Closes the dialog. `<DialogClose render={<Button />}>Cancel</DialogClose>` */
export const DialogClose = DialogPrimitive.Close;

export type DialogContentProps = Omit<
  ComponentProps<typeof DialogPrimitive.Popup>,
  "className" | "title"
> & {
  /** Heading of the dialog. Screen readers announce it when the dialog opens. */
  title: ReactNode;
  /** One or two sentences under the title. */
  description?: ReactNode;
  /** Buttons at the bottom, main action last. Stays visible while the body scrolls. */
  footer?: ReactNode;
  /** Name of the corner close button. Translate it with the rest of your app. */
  closeLabel?: string;
  className?: string;
};

/** The window itself, with its backdrop, heading and close button. */
export function DialogContent({
  title,
  description,
  footer,
  closeLabel = "Close",
  className,
  children,
  ...props
}: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none supports-[-webkit-touch-callout:none]:absolute dark:bg-black/60" />
      <DialogPrimitive.Viewport className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center sm:p-6">
        <DialogPrimitive.Popup
          className={cn(
            "relative flex max-h-full w-full max-w-md flex-col overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-xl outline-none",
            "transition-[opacity,scale,translate] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            "data-ending-style:translate-y-2 data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:translate-y-2 data-starting-style:scale-[0.98] data-starting-style:opacity-0",
            className,
          )}
          {...props}
        >
          <div className="flex flex-col gap-1.5 p-6 pr-14">
            <DialogPrimitive.Title className="text-lg leading-snug font-bold tracking-tight">
              {title}
            </DialogPrimitive.Title>
            {description != null && (
              <DialogPrimitive.Description className="text-sm text-muted-foreground">
                {description}
              </DialogPrimitive.Description>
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
            <div className="flex flex-col-reverse gap-2 border-t border-border bg-muted/50 px-6 py-4 sm:flex-row sm:justify-end">
              {footer}
            </div>
          )}
          {/* Last in the DOM, so focus lands on the content first. */}
          <DialogPrimitive.Close
            aria-label={closeLabel}
            className="absolute top-4 right-4 grid size-8 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors focus-visible:outline-hidden hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          >
            <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-4">
              <path d="m4 4 8 8m0-8-8 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </DialogPrimitive.Close>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Viewport>
    </DialogPrimitive.Portal>
  );
}
