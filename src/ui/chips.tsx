"use client";

import type { ReactNode } from "react";
import { Combobox } from "@base-ui/react/combobox";
import { cn } from "cn";

export type ChipsBoxProps = Pick<
  Combobox.Input.Props,
  "aria-label" | "placeholder" | "onKeyDown" | "onPaste" | "onBlur"
> & {
  /** Every chip has its own key and its own name. */
  chips: readonly { key: string; label: string }[];
  /** Names the crosses for screen readers. */
  removeLabel: (label: string) => string;
  /** Something at the end, like an arrow. */
  children?: ReactNode;
};

/** The box of `MultiSelect` and `TagInput`: what is picked so far, and the place to type right behind it. */
export function ChipsBox({ chips, removeLabel, placeholder, children, onKeyDown, ...props }: ChipsBoxProps) {
  return (
    <Combobox.InputGroup
      className={cn(
        "flex min-h-10 w-full cursor-text gap-1 rounded-lg border border-input bg-background p-1 text-base text-foreground transition-[border-color,box-shadow] duration-150 sm:text-sm motion-reduce:transition-none",
        "has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/25 has-[input:focus-visible]:outline-hidden",
        "data-invalid:border-destructive data-invalid:has-[input:focus-visible]:ring-destructive/25",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50",
      )}
    >
      <Combobox.Chips className="flex min-w-0 flex-1 flex-wrap gap-1">
        {chips.map(({ key, label }) => (
          <Combobox.Chip
            key={key}
            aria-label={label}
            className="flex h-7.5 max-w-full cursor-default items-center rounded-md bg-secondary ps-2.5 text-sm font-medium text-secondary-foreground select-none data-disabled:pe-2.5 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring forced-colors:border"
          >
            <span className="truncate">{label}</span>
            <Combobox.ChipRemove
              aria-label={removeLabel(label)}
              className="grid h-full w-7 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:text-foreground data-disabled:hidden motion-reduce:transition-none"
            >
              <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-3.5">
                <path d="m4 4 8 8m0-8-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </Combobox.ChipRemove>
          </Combobox.Chip>
        ))}
        <Combobox.Input
          placeholder={chips.length ? undefined : placeholder}
          onKeyDown={(event) => {
            // Base UI would throw everything away. That's too much for a key that people press to get out.
            if (event.key === "Escape" && event.currentTarget.ariaExpanded !== "true") event.preventBaseUIHandler();
            onKeyDown?.(event);
          }}
          // As wide as its text, so it only gets a row of its own once it needs one.
          className="field-sizing-content h-7.5 max-w-full min-w-4 grow bg-transparent ps-2 pe-1 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
          {...props}
        />
      </Combobox.Chips>
      {children}
    </Combobox.InputGroup>
  );
}
