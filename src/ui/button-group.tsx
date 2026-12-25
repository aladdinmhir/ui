"use client";

import type { ReactNode } from "react";
import { cn } from "cn";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Menu, MenuContent, MenuTrigger } from "@/components/ui/menu";

export interface ButtonGroupProps {
  /** Names the group for screen readers, such as "Zoom". */
  "aria-label": string;
  orientation?: "horizontal" | "vertical";
  /** Two or more buttons with `variant="outline"`, so that there is a line between them. */
  children: ReactNode;
  className?: string;
}

/** Buttons that belong together, in one shape. */
export function ButtonGroup({ orientation = "horizontal", className, ...props }: ButtonGroupProps) {
  return (
    <div
      role="group"
      className={cn(
        "isolate inline-flex w-fit *:active:scale-100 *:focus-visible:z-1",
        // An open menu puts hidden helpers next to its button. So this counts buttons and links only.
        orientation === "horizontal"
          ? "[&>:not(:nth-child(1_of_a,button))]:-ms-px [&>:not(:nth-child(1_of_a,button))]:rounded-s-none [&>:not(:nth-last-child(1_of_a,button))]:rounded-e-none"
          : "flex-col [&>:not(:nth-child(1_of_a,button))]:-mt-px [&>:not(:nth-child(1_of_a,button))]:rounded-t-none [&>:not(:nth-last-child(1_of_a,button))]:rounded-b-none",
        className,
      )}
      {...props}
    />
  );
}

/** The line between the two halves, and how wide the small one is. */
const lines = {
  default: "border-s-primary-foreground/25",
  secondary: "border-s-foreground/15",
  outline: "-ms-px",
};
const widths = { sm: "w-7", default: "w-9", lg: "w-11" };

export type SplitButtonProps = Omit<ButtonProps, "variant" | "size" | "aria-label"> & {
  variant?: keyof typeof lines;
  size?: keyof typeof widths;
  /** The other choices, as `MenuItem`s. */
  menu: ReactNode;
  /** Names the small button that opens them. Translate it with the rest of your app. */
  menuLabel?: string;
};

/** A button for what people do most, with a small one for the rest. */
export function SplitButton({
  variant = "default",
  size = "default",
  menu,
  menuLabel = "More choices",
  disabled,
  loading,
  className,
  ...props
}: SplitButtonProps) {
  return (
    <div role="group" className={cn("isolate inline-flex w-fit *:active:scale-100 *:focus-visible:z-1", className)}>
      <Button
        variant={variant}
        size={size}
        disabled={disabled}
        loading={loading}
        className="rounded-e-none"
        {...props}
      />
      <Menu>
        <MenuTrigger
          disabled={disabled || loading}
          render={
            <Button
              variant={variant}
              size={size}
              aria-label={menuLabel}
              className={cn("group/more rounded-s-none px-0", lines[variant], widths[size])}
            />
          }
        >
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            fill="none"
            className="transition-[rotate] duration-200 group-data-popup-open/more:rotate-180 motion-reduce:transition-none"
          >
            <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </MenuTrigger>
        <MenuContent align="end">{menu}</MenuContent>
      </Menu>
    </div>
  );
}
