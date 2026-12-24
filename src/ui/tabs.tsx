"use client";

import type { ComponentProps } from "react";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cn } from "cn";

type Styled<T> = Omit<T, "className"> & { className?: string };

export type TabsProps = Styled<ComponentProps<typeof TabsPrimitive.Root>>;

/**
 * Switches between views in the same place. Give it a `defaultValue`, or
 * `value` with `onValueChange` to control it yourself.
 */
export function Tabs({ className, ...props }: TabsProps) {
  return (
    <TabsPrimitive.Root
      className={cn("flex w-full flex-col gap-4 data-[orientation=vertical]:flex-row", className)}
      {...props}
    />
  );
}

export type TabsListProps = Styled<ComponentProps<typeof TabsPrimitive.List>> & {
  /** Names the group for screen readers, such as "Account settings". */
  "aria-label": string;
};

/** The row of tabs. The highlight slides to whichever tab is selected. */
export function TabsList({ className, children, ...props }: TabsListProps) {
  return (
    <TabsPrimitive.List
      className={cn(
        "relative isolate flex w-fit max-w-full gap-1 overflow-x-auto rounded-lg bg-muted p-1 [scrollbar-width:none]",
        "data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
        className,
      )}
      {...props}
    >
      {children}
      <TabsPrimitive.Indicator
        className={cn(
          "absolute top-0 left-0 -z-1 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) translate-y-(--active-tab-top) rounded-md bg-background shadow-sm",
          "transition-[translate,width,height] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          // High contrast mode takes the background away.
          "forced-colors:outline-2 forced-colors:-outline-offset-2",
        )}
      />
    </TabsPrimitive.List>
  );
}

export type TabsTriggerProps = Styled<ComponentProps<typeof TabsPrimitive.Tab>>;

/** One tab. Its `value` must match the `value` of a `TabsContent`. */
export function TabsTrigger({ className, ...props }: TabsTriggerProps) {
  return (
    <TabsPrimitive.Tab
      className={cn(
        "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md px-3 text-sm font-semibold whitespace-nowrap text-muted-foreground select-none",
        "transition-colors duration-150 hover:text-foreground data-active:text-foreground motion-reduce:transition-none",
        "focus-visible:outline-hidden focus-visible:-outline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:hover:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export type TabsContentProps = Styled<ComponentProps<typeof TabsPrimitive.Panel>>;

/** The view for one tab. */
export function TabsContent({ className, ...props }: TabsContentProps) {
  return (
    <TabsPrimitive.Panel
      className={cn(
        "min-w-0 flex-1 rounded-lg text-sm text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background",
        className,
      )}
      {...props}
    />
  );
}
