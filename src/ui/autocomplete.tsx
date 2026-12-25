"use client";

import { useState, type ReactNode } from "react";
import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { cn } from "cn";
import {
  controlClassName,
  Field,
  labelClassName,
  type AccessibleName,
  type FieldProps,
  type TextCheck,
} from "@/components/ui/field-parts";
import { scrollClassName } from "@/components/ui/scroll";
import { search, type Findable } from "@/components/ui/search";

export interface Suggestion extends Findable {
  /** Something short on the right, like the country of a city. */
  hint?: ReactNode;
}

export type AutocompleteProps = FieldProps &
  AccessibleName &
  Pick<AutocompletePrimitive.Input.Props, "autoComplete" | "inputMode" | "maxLength"> & {
    /** What people may mean. They can still write something else. */
    suggestions: readonly (string | Suggestion)[];
    defaultValue?: string;
    /** The text, when you control it with `onValueChange`. */
    value?: string;
    onValueChange?: (text: string) => void;
    /** Shows this many at a time. */
    limit?: number;
    /** Set it to `false` when your server already looked for the right ones. */
    filter?: boolean;
    /** Shows a spinner while the suggestions are on their way. */
    loading?: boolean;
    placeholder?: string;
    /** Checks the text when a `Form` is sent. Returns what's wrong with it, or nothing when it's fine. */
    validate?: TextCheck;
    name?: string;
    required?: boolean;
    disabled?: boolean;
  };

/** A text box that suggests how the text could go on. */
export function Autocomplete({
  suggestions,
  defaultValue = "",
  value,
  onValueChange,
  limit = 8,
  filter = true,
  loading = false,
  validate,
  label,
  "aria-label": ariaLabel,
  description,
  error,
  name,
  required,
  disabled,
  className,
  ...props
}: AutocompleteProps) {
  const [ownText, setOwnText] = useState(defaultValue);
  const text = value ?? ownText;

  const all = suggestions.map((suggestion) => (typeof suggestion === "string" ? { label: suggestion } : suggestion));
  const found = (filter ? search<Suggestion>(all, text) : all).slice(0, limit);
  // Nobody needs a suggestion for what is there already.
  const isComplete = found.length === 1 && found[0].label === text;

  return (
    <Field
      name={name}
      disabled={disabled}
      description={description}
      error={error}
      validate={validate}
      className={className}
    >
      <AutocompletePrimitive.Root<Suggestion>
        items={isComplete ? [] : found}
        filter={null}
        value={text}
        onValueChange={(next) => {
          setOwnText(next);
          onValueChange?.(next);
        }}
        itemToStringValue={({ label }) => label}
        required={required}
      >
        {label != null && <FieldPrimitive.Label className={labelClassName}>{label}</FieldPrimitive.Label>}
        <div className="relative">
          <AutocompletePrimitive.Input
            aria-label={ariaLabel}
            aria-busy={loading || undefined}
            onKeyDown={(event) => {
              // Base UI would empty the box. That's too much for a key that people press to get out.
              if (event.key === "Escape" && event.currentTarget.ariaExpanded !== "true") event.preventBaseUIHandler();
            }}
            className={cn(controlClassName, "ps-3 placeholder:text-muted-foreground", loading ? "pe-10" : "pe-3")}
            {...props}
          />
          {loading && (
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="pointer-events-none absolute end-3 top-3 size-4 animate-spin text-muted-foreground motion-reduce:animate-none"
            >
              <circle cx="8" cy="8" r="6.5" strokeOpacity="0.25" />
              <path d="M14.5 8A6.5 6.5 0 0 0 8 1.5" />
            </svg>
          )}
        </div>
        <AutocompletePrimitive.Portal>
          <AutocompletePrimitive.Positioner
            align="start"
            sideOffset={6}
            collisionPadding={8}
            className="z-50 outline-none data-empty:hidden"
          >
            <AutocompletePrimitive.Popup
              className={cn(
                scrollClassName,
                "max-h-[min(20rem,var(--available-height))] w-(--anchor-width) min-w-40 max-w-(--available-width) scroll-py-1 overscroll-contain rounded-xl border border-border bg-popover text-popover-foreground shadow-lg outline-none",
                // It leaves right away, because what's in it changes with the text.
                "transition-opacity duration-150 data-ending-style:transition-none data-starting-style:opacity-0 motion-reduce:transition-none",
              )}
            >
              <AutocompletePrimitive.List className="p-1">
                {(suggestion: Suggestion) => (
                  <AutocompletePrimitive.Item
                    key={suggestion.label}
                    value={suggestion}
                    className="flex min-h-9 cursor-pointer items-center justify-between gap-4 rounded-md px-2.5 py-1.5 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:outline-hidden data-highlighted:-outline-offset-2"
                  >
                    <span className="min-w-0">{suggestion.label}</span>
                    {suggestion.hint != null && (
                      <span className="shrink-0 text-muted-foreground tabular-nums">{suggestion.hint}</span>
                    )}
                  </AutocompletePrimitive.Item>
                )}
              </AutocompletePrimitive.List>
            </AutocompletePrimitive.Popup>
          </AutocompletePrimitive.Positioner>
        </AutocompletePrimitive.Portal>
      </AutocompletePrimitive.Root>
    </Field>
  );
}
