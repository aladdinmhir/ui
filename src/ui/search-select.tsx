"use client";

import { useRef, useState, type ReactNode } from "react";
// Base UI still calls the search field a preview, so read its changelog before you update.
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
import { search, type Findable } from "@/components/ui/search";

export interface SearchOption<Value extends string = string> extends Findable {
  value: Value;
  /** Something short on the right, like a time or a price. */
  hint?: ReactNode;
}

type RootProps<Value extends string> = SelectPrimitive.Root.Props<Value, false>;

export type SearchSelectProps<Value extends string = string> = Omit<
  RootProps<Value>,
  "items" | "children" | "multiple" | "value" | "defaultValue"
> &
  FieldProps &
  AccessibleName & {
    options: readonly SearchOption<Value>[];
    /** Picked at the start. Must be the value of one of the `options`. */
    defaultValue?: NoInfer<Value> | null;
    /** The picked value, when you control it with `onValueChange`. */
    value?: NoInfer<Value> | null;
    /** Shows this many at a time, and always the picked one. The search finds the others. */
    limit?: number;
    /** Shown until something is picked. It is not a replacement for `label`. */
    placeholder?: string;
    /** Shown in the search field, and its name for screen readers. */
    searchLabel?: string;
    /** Shown when the search finds nothing. */
    emptyText?: ReactNode;
    /** Classes for the box that opens the list. `className` goes on the wrapper. */
    triggerClassName?: string;
  };

/** A `Select` for long lists. People type a few letters to find their option. */
export function SearchSelect<const Value extends string = string>({
  options,
  defaultValue,
  value,
  onValueChange,
  onOpenChange,
  limit = 100,
  placeholder = "Select an option",
  searchLabel = "Search",
  emptyText = "Nothing found.",
  label,
  "aria-label": ariaLabel,
  description,
  error,
  name,
  disabled,
  className,
  triggerClassName,
  ...props
}: SearchSelectProps<Value>) {
  const [query, setQuery] = useState("");
  const last = useRef<Value | null | undefined>(defaultValue);
  /** What was picked when the list opened. */
  const [picked, setPicked] = useState<Value | null | undefined>(value ?? defaultValue);

  const found = search(options, query);
  const shown = found.slice(0, limit);
  // If the picked one is further down, it goes on top. Otherwise nobody would see it in the list.
  const hidden = query ? undefined : found.slice(limit).find((option) => option.value === picked);
  if (hidden) shown.unshift(hidden);

  return (
    <Field
      name={name}
      disabled={disabled}
      description={description}
      error={error}
      className={className}
    >
      <SelectPrimitive.FilterProvider
        // The options are searched below, together with their other words.
        filter={null}
        value={query}
        onValueChange={setQuery}
        autoHighlight
      >
        <SelectPrimitive.Root<Value>
          items={[...options]}
          defaultValue={defaultValue}
          value={value}
          onValueChange={(next, details) => {
            onValueChange?.(next, details);
            if (!details.isCanceled) last.current = next;
          }}
          onOpenChange={(open, details) => {
            onOpenChange?.(open, details);
            if (open) setPicked(value === undefined ? last.current : value);
          }}
          {...props}
        >
          {label != null && (
            <SelectPrimitive.Label className={cn(labelClassName, "cursor-default")}>
              {label}
            </SelectPrimitive.Label>
          )}
          <SelectPrimitive.Trigger
            aria-label={ariaLabel}
            onKeyDown={(event) => {
              const { key, ctrlKey, metaKey, altKey, currentTarget: box } = event;
              if (key.length > 1 || key === " " || ctrlKey || metaKey || altKey) return;
              // Letters start the search. Base UI would pick something right away, from this short list only.
              event.preventBaseUIHandler();
              event.preventDefault();
              const isOpen = box.ariaExpanded === "true";
              // People may type on before the cursor is in the search.
              setQuery((typed) => (isOpen ? typed + key : key));
              if (!isOpen) box.click();
            }}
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
              align="start"
              sideOffset={6}
              alignItemWithTrigger={false}
              className="z-50 outline-none"
            >
              <SelectPrimitive.Popup
                className={cn(
                  "flex max-h-[min(22rem,var(--available-height))] w-(--anchor-width) min-w-72 max-w-(--available-width) origin-(--transform-origin) flex-col overflow-clip rounded-xl border border-border bg-popover text-popover-foreground shadow-lg outline-none",
                  "transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none",
                )}
              >
                <div className="relative shrink-0 border-b border-border">
                  <svg
                    aria-hidden
                    viewBox="0 0 16 16"
                    fill="none"
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                  >
                    <path d="m10.5 10.5 3 3M12 7A5 5 0 1 1 2 7a5 5 0 0 1 10 0Z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                  </svg>
                  <SelectPrimitive.Input
                    aria-label={searchLabel}
                    placeholder={searchLabel}
                    className="h-11 w-full bg-transparent pr-3.5 pl-10 text-base outline-none placeholder:text-muted-foreground sm:text-sm"
                  />
                </div>
                <SelectPrimitive.Empty className="px-3.5 py-3 text-sm text-pretty text-muted-foreground empty:hidden">
                  {emptyText}
                </SelectPrimitive.Empty>
                {/* The space around the option in use keeps it in the middle, away from the edges. */}
                <SelectPrimitive.List
                  className={cn(
                    scrollClassName,
                    "min-h-0 scroll-py-1 overscroll-contain p-1 empty:hidden [@media(min-height:36rem)]:scroll-py-34",
                  )}
                >
                  {shown.map((option) => (
                    <SelectPrimitive.Item
                      key={option.value}
                      value={option.value}
                      label={option.label}
                      className="flex min-h-9 cursor-pointer items-center justify-between gap-4 rounded-md px-2.5 py-1.5 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:outline-hidden data-highlighted:-outline-offset-2 data-selected:bg-primary data-selected:text-primary-foreground data-selected:forced-color-adjust-none forced-colors:data-selected:bg-[Highlight] forced-colors:data-selected:text-[HighlightText] forced-colors:data-selected:outline-[HighlightText] forced-colors:data-selected:-outline-offset-4"
                    >
                      <SelectPrimitive.ItemText className="min-w-0 truncate">
                        {option.label}
                      </SelectPrimitive.ItemText>
                      {option.hint != null && (
                        <span className="shrink-0 tabular-nums opacity-65">{option.hint}</span>
                      )}
                    </SelectPrimitive.Item>
                  ))}
                </SelectPrimitive.List>
              </SelectPrimitive.Popup>
            </SelectPrimitive.Positioner>
          </SelectPrimitive.Portal>
        </SelectPrimitive.Root>
      </SelectPrimitive.FilterProvider>
    </Field>
  );
}
