"use client";

import { useState, type ReactNode } from "react";
import { Combobox } from "@base-ui/react/combobox";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { cn } from "cn";
import { Field, labelClassName, type AccessibleName, type FieldProps } from "@/components/ui/field-parts";
import { scrollClassName } from "@/components/ui/scroll";
import { search, type Findable } from "@/components/ui/search";
import { ChipsBox } from "@/components/ui/chips";

export interface MultiSelectOption<Value extends string = string> extends Findable {
  value: Value;
  /** Something short on the right, like a price. */
  hint?: ReactNode;
  disabled?: boolean;
}

export type MultiSelectProps<Value extends string = string> = FieldProps &
  AccessibleName & {
    options: readonly MultiSelectOption<Value>[];
    /** Picked at the start. */
    defaultValue?: readonly NoInfer<Value>[];
    /** What is picked, when you control it with `onValueChange`. */
    value?: readonly NoInfer<Value>[];
    onValueChange?: (values: Value[]) => void;
    /** Shows this many at a time. The search finds the others. */
    limit?: number;
    /** Shown until something is picked. It is not a replacement for `label`. */
    placeholder?: string;
    /** Shown when the search finds nothing. */
    emptyText?: ReactNode;
    /** Names the cross of each one for screen readers. */
    removeLabel?: (label: string) => string;
    /** The name the values are sent with. A form gets one entry for each. */
    name?: string;
    required?: boolean;
    disabled?: boolean;
  };

/** Picks a few from a list. People type to find them, and see what they have. */
export function MultiSelect<const Value extends string = string>({
  options,
  defaultValue = [],
  value,
  onValueChange,
  limit = 100,
  placeholder = "Pick a few",
  emptyText = "Nothing found.",
  removeLabel = (label) => `Remove ${label}`,
  label,
  "aria-label": ariaLabel,
  description,
  error,
  name,
  required,
  disabled,
  className,
}: MultiSelectProps<Value>) {
  const [ownValue, setOwnValue] = useState<readonly Value[]>(defaultValue);
  const [text, setText] = useState("");
  /** What the list is searched for. The box is empty right after a pick, but the list still has to leave. */
  const [query, setQuery] = useState("");
  const values = value ?? ownValue;
  const picked = values.map((value) => options.find((option) => option.value === value) ?? { value, label: value });

  return (
    <Field name={name} disabled={disabled} description={description} error={error} className={className}>
      <Combobox.Root<MultiSelectOption<Value>, true>
        multiple
        items={search(options, query).slice(0, limit)}
        // The options are already searched, together with their other words.
        filter={null}
        autoHighlight
        value={picked}
        onValueChange={(options) => {
          const next = options.map(({ value }) => value);
          setOwnValue(next);
          onValueChange?.(next);
        }}
        inputValue={text}
        onInputValueChange={(text, { reason }) => {
          setText(text);
          if (reason !== "input-clear") setQuery(text);
        }}
        onOpenChange={(open, { reason }) => open && reason !== "input-change" && setQuery("")}
        isItemEqualToValue={(option, other) => option.value === other.value}
        itemToStringValue={({ value }) => value}
        required={required}
      >
        {label != null && <FieldPrimitive.Label className={labelClassName}>{label}</FieldPrimitive.Label>}
        <ChipsBox
          aria-label={ariaLabel}
          chips={picked.map(({ value, label }) => ({ key: value, label }))}
          removeLabel={removeLabel}
          placeholder={placeholder}
        >
          <Combobox.Trigger
            // The keyboard opens the list with the arrow keys, right where people type.
            tabIndex={-1}
            aria-hidden
            className="group/arrow grid h-7.5 w-8 shrink-0 cursor-pointer place-items-center text-muted-foreground outline-none data-disabled:cursor-not-allowed"
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              className="size-4 transition-transform duration-200 group-data-popup-open/arrow:rotate-180 motion-reduce:transition-none"
            >
              <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Combobox.Trigger>
        </ChipsBox>
        <Combobox.Portal>
          <Combobox.Positioner align="start" sideOffset={6} collisionPadding={8} className="z-50 outline-none">
            <Combobox.Popup
              className={cn(
                scrollClassName,
                "max-h-[min(20rem,var(--available-height))] w-(--anchor-width) min-w-48 max-w-(--available-width) origin-(--transform-origin) scroll-py-1 overscroll-contain rounded-xl border border-border bg-popover text-popover-foreground shadow-lg outline-none",
                "transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none",
              )}
            >
              <Combobox.Empty className="px-3.5 py-3 text-sm text-pretty text-muted-foreground empty:hidden">
                {emptyText}
              </Combobox.Empty>
              <Combobox.List className="p-1 empty:hidden">
                {(option: MultiSelectOption<Value>) => (
                  <Combobox.Item
                    key={option.value}
                    value={option}
                    disabled={option.disabled}
                    className="flex min-h-9 cursor-pointer items-center gap-3 rounded-md px-2.5 py-1.5 text-sm outline-none select-none data-disabled:cursor-not-allowed data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:outline-hidden data-highlighted:-outline-offset-2 data-selected:font-medium"
                  >
                    <span className="min-w-0 flex-1">{option.label}</span>
                    {option.hint != null && (
                      <span className="shrink-0 font-normal text-muted-foreground tabular-nums">{option.hint}</span>
                    )}
                    <span className="size-4 shrink-0">
                      <Combobox.ItemIndicator>
                        <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-4">
                          <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </Combobox.ItemIndicator>
                    </span>
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    </Field>
  );
}
