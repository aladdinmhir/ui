"use client";

import type { ComponentProps, ReactNode } from "react";
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { cn } from "cn";

export type AccordionProps = Omit<ComponentProps<typeof AccordionPrimitive.Root>, "className"> & {
  className?: string;
};

/**
 * A list of questions or headings that open when they're pressed. Closed text can still be
 * found with the search of the browser, which opens the right one by itself.
 */
export function Accordion({ className, ...props }: AccordionProps) {
  return (
    <AccordionPrimitive.Root
      hiddenUntilFound
      className={cn("flex w-full flex-col gap-1", className)}
      {...props}
    />
  );
}

export interface AccordionItemProps {
  /** The part that is always in view, and that opens the rest. */
  title: ReactNode;
  /** Only needed when you use `defaultValue` or `value` on `Accordion`. */
  value?: string;
  disabled?: boolean;
  /** What shows up when it's open. */
  children: ReactNode;
  className?: string;
}

export function AccordionItem({ title, children, className, ...props }: AccordionItemProps) {
  return (
    <AccordionPrimitive.Item
      className={cn(
        "rounded-xl text-foreground transition-colors duration-200 data-open:bg-muted motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      <AccordionPrimitive.Header>
        <AccordionPrimitive.Trigger className="group/trigger flex w-full cursor-pointer items-center justify-between gap-4 rounded-xl py-3 pr-3 pl-4 text-left font-semibold focus-visible:outline-hidden focus-visible:-outline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-disabled:cursor-not-allowed data-disabled:opacity-50">
          <span className="min-w-0">{title}</span>
          <span
            aria-hidden
            className="grid size-7 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground transition-[background-color,color,rotate] duration-250 group-hover/trigger:bg-[color-mix(in_oklab,var(--secondary),var(--foreground)_10%)] group-data-panel-open/trigger:rotate-180 group-data-panel-open/trigger:bg-primary group-data-panel-open/trigger:text-primary-foreground motion-reduce:transition-none"
          >
            {/* The plus loses one of its lines and turns into a minus. */}
            <svg viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" className="size-4">
              <path d="M4 8h8" />
              <path
                d="M8 4v8"
                className="origin-center transition-[scale] duration-250 group-data-panel-open/trigger:scale-y-0 motion-reduce:transition-none"
              />
            </svg>
          </span>
        </AccordionPrimitive.Trigger>
      </AccordionPrimitive.Header>
      <AccordionPrimitive.Panel className="h-(--accordion-panel-height) overflow-hidden text-sm text-pretty text-muted-foreground transition-[height] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none">
        <div className="pr-14 pb-4 pl-4">{children}</div>
      </AccordionPrimitive.Panel>
    </AccordionPrimitive.Item>
  );
}
