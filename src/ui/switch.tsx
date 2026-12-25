"use client";

import type { ReactNode } from "react";
import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { cn } from "cn";
import { keepTicks } from "@/components/ui/field-parts";

export type SwitchProps = Omit<
  SwitchPrimitive.Root.Props,
  "children" | "className" | "render" | "nativeButton" | "aria-label"
> & {
  /** Says what is on. Pressing it works too. */
  label: ReactNode;
  /** Classes for the wrapper around the switch and its label. */
  className?: string;
};

/** Turns something on or off, and it counts right away. */
export function Switch({ label, className, ...props }: SwitchProps) {
  return (
    <label
      ref={keepTicks}
      className={cn(
        "group/switch flex w-fit cursor-pointer items-center gap-2.5 text-sm font-semibold text-foreground select-none has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50",
        className,
      )}
    >
      <SwitchPrimitive.Root
        className="flex h-6.5 w-11 shrink-0 cursor-[inherit] rounded-full bg-input p-0.75 transition-colors duration-200 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-checked:bg-primary motion-reduce:transition-none forced-colors:border forced-colors:p-0.5 forced-colors:data-checked:bg-[Highlight]"
        {...props}
      >
        {/* It stretches while it's held down, towards where it will go. */}
        <SwitchPrimitive.Thumb className="h-5 w-5 rounded-full bg-background forced-colors:bg-[CanvasText] forced-colors:data-checked:bg-[HighlightText] transition-[translate,width] duration-200 ease-[cubic-bezier(0.3,1.4,0.5,1)] group-active/switch:w-6 data-checked:translate-x-4.5 group-active/switch:data-checked:translate-x-3.5 rtl:data-checked:-translate-x-4.5 rtl:group-active/switch:data-checked:-translate-x-3.5 motion-reduce:transition-none" />
      </SwitchPrimitive.Root>
      {label}
    </label>
  );
}
