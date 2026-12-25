"use client";

import type { ReactNode } from "react";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { cn } from "cn";
import {
  controlClassName,
  Field,
  labelClassName,
  type AccessibleName,
  type FieldProps,
} from "@/components/ui/field-parts";
import { scrollClassName } from "@/components/ui/scroll";

export interface SelectOption<Value extends string = string> {
  value: Value;
  label: ReactNode;
  disabled?: boolean;
}

type RootProps<Value extends string> = SelectPrimitive.Root.Props<Value, false>;

export type SelectProps<Value extends string = string> = Omit<
  RootProps<Value>,
  "items" | "children" | "multiple" | "value" | "defaultValue"
> &
  FieldProps &
  AccessibleName & {
    /** The choices, in the order they should appear. */
    options: readonly SelectOption<Value>[];
    /** Picked at the start. Must be the value of one of the `options`. */
    defaultValue?: NoInfer<Value> | null;
    /** The picked value, when you control it with `onValueChange`. */
    value?: NoInfer<Value> | null;
    /** Shown until something is picked. It is not a replacement for `label`. */
    placeholder?: string;
    /** Classes for the box that opens the list. `className` goes on the wrapper. */
    triggerClassName?: string;
  };

/** Picks one option from a list, with its label, help text and error message. */
export function Select<const Value extends string = string>({
  options,
  placeholder = "Select an option",
  label,
  "aria-label": ariaLabel,
  description,
  error,
  name,
  disabled,
  className,
  triggerClassName,
  ...props
}: SelectProps<Value>) {
  return (
    <Field
      name={name}
      disabled={disabled}
      description={description}
      error={error}
      className={className}
    >
      <SelectPrimitive.Root<Value> items={[...options]} {...props}>
        {label != null && (
          <SelectPrimitive.Label className={cn(labelClassName, "cursor-default")}>
            {label}
          </SelectPrimitive.Label>
        )}
        <SelectPrimitive.Trigger
          aria-label={ariaLabel}
          className={cn(
            controlClassName,
            "group/select flex cursor-pointer items-center justify-between gap-2 pr-2.5 pl-3 text-left select-none",
            triggerClassName,
          )}
        >
          <SelectPrimitive.Value
            placeholder={placeholder}
            className="truncate data-placeholder:text-muted-foreground"
          />
          <SelectPrimitive.Icon className="shrink-0 text-muted-foreground transition-transform duration-200 group-data-popup-open/select:rotate-180 motion-reduce:transition-none">
            <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-4">
              <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal>
          <SelectPrimitive.Positioner
            sideOffset={6}
            alignItemWithTrigger={false}
            className="z-50 outline-none"
          >
            <SelectPrimitive.Popup
              className={cn(
                scrollClassName,
                "max-h-[min(20rem,var(--available-height))] w-(--anchor-width) min-w-40 origin-(--transform-origin) scroll-py-1 overscroll-contain rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg outline-none",
                "transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none",
              )}
            >
              <SelectPrimitive.List>
                {options.map((option) => (
                  <SelectPrimitive.Item
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    className="flex min-h-9 cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-sm outline-none select-none data-disabled:cursor-not-allowed data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:outline-hidden data-highlighted:-outline-offset-2"
                  >
                    <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                    <SelectPrimitive.ItemIndicator className="shrink-0">
                      <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-4">
                        <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </SelectPrimitive.ItemIndicator>
                  </SelectPrimitive.Item>
                ))}
              </SelectPrimitive.List>
            </SelectPrimitive.Popup>
          </SelectPrimitive.Positioner>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    </Field>
  );
}
