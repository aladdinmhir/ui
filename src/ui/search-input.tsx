"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { cn } from "cn";
import {
  controlClassName,
  Field,
  labelClassName,
  type AccessibleName,
  type FieldProps,
} from "@/components/ui/field-parts";
import { Keys } from "@/components/ui/keys";

export type SearchInputProps = Omit<
  ComponentProps<typeof FieldPrimitive.Control>,
  "className" | "aria-label" | "render" | "type" | "value" | "defaultValue" | "onValueChange"
> &
  Omit<FieldProps, "error"> &
  AccessibleName & {
    defaultValue?: string;
    /** The text, when you control it with `onValueChange`. */
    value?: string;
    onValueChange?: (text: string) => void;
    /** Runs when people stop typing for a moment, or press Enter. Ask your server from here. */
    onSearch?: (text: string) => void;
    /** Turns the icon into a spinner while the results are on their way. */
    loading?: boolean;
    /** A single key that brings people here from anywhere on the page, like "/". */
    hotkey?: string;
    /** Names the button that empties it. Translate it with the rest of your app. */
    clearLabel?: string;
  };

/** Whether someone is writing somewhere, so a letter belongs there. */
const isWriting = (element: Element | null) =>
  element instanceof HTMLElement && (element.isContentEditable || element.matches("input, textarea, select"));

/** A box to search in, with a cross to start over. */
export function SearchInput({
  defaultValue = "",
  value,
  onValueChange,
  onSearch,
  loading = false,
  hotkey,
  clearLabel = "Clear the search",
  placeholder = "Search",
  onKeyDown,
  label,
  description,
  name,
  disabled,
  className,
  ...props
}: SearchInputProps) {
  const input = useRef<HTMLInputElement>(null);
  const pause = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [ownText, setOwnText] = useState(defaultValue);
  const text = value ?? ownText;

  useEffect(() => () => clearTimeout(pause.current), []);

  useEffect(() => {
    if (!hotkey) return;
    const listen = (event: KeyboardEvent) => {
      if (event.key !== hotkey || event.ctrlKey || event.metaKey || event.altKey) return;
      if (isWriting(document.activeElement)) return;
      event.preventDefault();
      input.current?.focus();
    };
    addEventListener("keydown", listen);
    return () => removeEventListener("keydown", listen);
  }, [hotkey]);

  /** Without a wait, it doesn't have to be a pause in the typing. */
  function searchFor(next: string, wait = 0) {
    clearTimeout(pause.current);
    if (wait) pause.current = setTimeout(() => onSearch?.(next), wait);
    else onSearch?.(next);
  }

  function change(next: string, wait?: number) {
    setOwnText(next);
    onValueChange?.(next);
    searchFor(next, wait);
  }

  return (
    <Field name={name} disabled={disabled} description={description} className={className}>
      {label != null && <FieldPrimitive.Label className={labelClassName}>{label}</FieldPrimitive.Label>}
      <div className="group/search relative">
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          className={cn(
            "pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-muted-foreground",
            loading && "animate-spin motion-reduce:animate-none",
          )}
        >
          {loading ? (
            <>
              <circle cx="8" cy="8" r="6.5" strokeOpacity="0.25" strokeWidth="2" />
              <path d="M14.5 8A6.5 6.5 0 0 0 8 1.5" strokeWidth="2" />
            </>
          ) : (
            <path d="m10.5 10.5 3 3M12 7A5 5 0 1 1 2 7a5 5 0 0 1 10 0Z" strokeWidth="1.75" />
          )}
        </svg>
        <FieldPrimitive.Control
          ref={input}
          role="searchbox"
          enterKeyHint="search"
          autoComplete="off"
          spellCheck={false}
          aria-busy={loading || undefined}
          aria-keyshortcuts={hotkey}
          placeholder={placeholder}
          value={text}
          onValueChange={(next) => change(next, 300)}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.key === "Enter") searchFor(text);
            if (event.key !== "Escape" || !text) return;
            // The first Escape empties it. The next one may close the window around it.
            event.stopPropagation();
            change("");
          }}
          className={cn(controlClassName, "ps-9.5 pe-11 placeholder:text-muted-foreground")}
          {...props}
        />
        {text ? (
          <button
            type="button"
            aria-label={clearLabel}
            disabled={disabled}
            onClick={() => {
              change("");
              input.current?.focus();
            }}
            className="absolute inset-y-0 end-0 grid w-11 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors focus-visible:outline-hidden focus-visible:-outline-offset-2 enabled:hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
          >
            <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-4">
              <path d="m4 4 8 8m0-8-8 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </button>
        ) : (
          hotkey && (
            <span
              aria-hidden
              // Phones have no keys, and with the cursor in the box it did its job.
              className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-muted-foreground transition-opacity duration-150 group-focus-within/search:opacity-0 pointer-coarse:hidden motion-reduce:transition-none"
            >
              <Keys keys={hotkey} />
            </span>
          )
        )}
      </div>
    </Field>
  );
}
