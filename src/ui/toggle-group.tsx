"use client";

import { useState, type ReactNode } from "react";
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { cn } from "cn";
import { Tooltip } from "@/components/ui/tooltip";

export interface ToggleOption<Value extends string = string> {
  value: Value;
  /** The text. With an `icon`, it's the hint that shows up and the name for screen readers. */
  label: string;
  /** Shown instead of the text. */
  icon?: ReactNode;
  disabled?: boolean;
}

interface SharedProps<Value extends string> {
  /** Names the group for screen readers, such as "Text alignment". */
  "aria-label": string;
  options: readonly ToggleOption<Value>[];
  size?: "sm" | "default";
  disabled?: boolean;
  className?: string;
}

export type ToggleGroupProps<Value extends string = string> = SharedProps<Value> &
  (
    | {
        /** Lets people turn on more than one. */
        multiple?: false;
        /** The picked one at the start. */
        defaultValue?: NoInfer<Value>;
        /** The picked one, when you control it with `onValueChange`. */
        value?: NoInfer<Value>;
        onValueChange?: (value: Value) => void;
      }
    | {
        multiple: true;
        defaultValue?: readonly NoInfer<Value>[];
        value?: readonly NoInfer<Value>[];
        onValueChange?: (value: Value[]) => void;
      }
  );

const toList = <Value,>(value: Value | readonly Value[] | undefined) =>
  value === undefined ? undefined : ([value].flat() as Value[]);

/** A few choices in one row. One is always picked, or as many as people like. */
export function ToggleGroup<const Value extends string = string>({
  options,
  size = "default",
  multiple = false,
  defaultValue,
  value,
  onValueChange,
  className,
  ...props
}: ToggleGroupProps<Value>) {
  const [ownValue, setOwnValue] = useState(() => toList<Value>(defaultValue) ?? []);
  const on = toList<Value>(value) ?? ownValue;
  const place = multiple ? -1 : options.findIndex((option) => option.value === on[0]);

  function change(next: Value[]) {
    // Pressing the picked one again would leave none.
    if (!multiple && !next.length) return;
    setOwnValue(next);
    (onValueChange as ((value: Value | Value[]) => void) | undefined)?.(multiple ? next : next[0]);
  }

  return (
    <ToggleGroupPrimitive
      multiple={multiple}
      value={on}
      onValueChange={change}
      className={cn("inline-flex w-fit max-w-full rounded-lg bg-muted p-1", className)}
      {...props}
    >
      <div className={cn("relative isolate grid grid-flow-col", multiple ? "gap-1" : "auto-cols-fr")}>
        {place >= 0 && (
          <span
            aria-hidden
            style={{ width: `${100 / options.length}%`, insetInlineStart: `${(place * 100) / options.length}%` }}
            className="absolute inset-y-0 -z-1 rounded-md bg-background shadow-sm transition-[inset-inline-start] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] forced-colors:bg-[Highlight] motion-reduce:transition-none"
          />
        )}
        {options.map((option) => {
          const toggle = (
            <TogglePrimitive
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              aria-label={option.icon != null ? option.label : undefined}
              className={cn(
                "inline-flex cursor-pointer items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap text-muted-foreground select-none",
                "transition-colors duration-150 hover:text-foreground data-pressed:text-foreground forced-colors:data-pressed:text-[HighlightText] forced-colors:data-pressed:forced-color-adjust-none motion-reduce:transition-none",
                "focus-visible:outline-hidden focus-visible:-outline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                "data-disabled:cursor-not-allowed data-disabled:opacity-50 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
                size === "sm" ? "h-6 min-w-7 px-2 text-xs" : "h-8 min-w-9 px-3 text-sm",
                option.icon != null && "px-0",
                multiple && "data-pressed:bg-background data-pressed:shadow-sm forced-colors:data-pressed:bg-[Highlight]",
              )}
            >
              {option.icon ?? option.label}
            </TogglePrimitive>
          );
          // A picture alone doesn't tell everybody what it does.
          return option.icon != null ? (
            <Tooltip key={option.value} content={option.label}>
              {toggle}
            </Tooltip>
          ) : (
            toggle
          );
        })}
      </div>
    </ToggleGroupPrimitive>
  );
}
