"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "cn";
import type { TextCheck } from "@/components/ui/field-parts";

export interface InlineEditProps {
  /** What the text is, such as "Project name". Screen readers say it before the text. */
  label: string;
  value: string;
  /** Saves the new text. When it fails, throw an error, and its message shows up under the text. */
  onSave: (text: string) => void | Promise<void>;
  /** Checks the new text. Returns what's wrong with it, or nothing when it's fine. */
  validate?: TextCheck;
  /** Shown while there is no text. */
  placeholder?: string;
  maxLength?: number;
  disabled?: boolean;
  /** Give it the size and weight of the text around it. */
  className?: string;
}

/** Text that turns into a text box when people press it. Enter saves it, Escape brings the old one back. */
export function InlineEdit({
  label,
  value,
  onSave,
  validate,
  placeholder = "Add a text",
  maxLength,
  disabled,
  className,
}: InlineEditProps) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");
  const isEditing = draft !== null;
  /** After a key, the focus goes back to the text. After a press somewhere else, it stays there. */
  const goBack = useRef(false);

  useEffect(() => {
    if (isEditing || !goBack.current) return;
    goBack.current = false;
    button.current?.focus();
  }, [isEditing]);

  function stop(withKey: boolean) {
    goBack.current = withKey;
    setDraft(null);
    setProblem("");
  }

  async function save(withKey: boolean) {
    if (draft === null || saving) return;
    const text = draft.trim();
    if (text === value) return stop(withKey);
    const wrong = validate?.(text);
    if (wrong) return setProblem(wrong);

    setSaving(true);
    try {
      await onSave(text);
      stop(withKey);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : String(error));
    } finally {
      setSaving(false);
    }
  }

  // The same box for both, so nothing moves when one turns into the other.
  const box = "rounded-md px-1.5 py-0.5 [font:inherit] [letter-spacing:inherit] text-inherit";

  return (
    <span className={cn("-mx-1.5 inline-flex max-w-full flex-col items-start gap-1 text-foreground", className)}>
      {isEditing ? (
        // The hidden copy of the text gives the text box its width.
        <span className="inline-grid max-w-full *:col-start-1 *:row-start-1">
          <span aria-hidden className={cn(box, "invisible overflow-hidden whitespace-pre")}>
            {draft || placeholder}{" "}
          </span>
          <input
            autoFocus
            size={1}
            aria-label={label}
            aria-invalid={Boolean(problem) || undefined}
            aria-describedby={problem ? id : undefined}
            aria-busy={saving || undefined}
            readOnly={saving}
            maxLength={maxLength}
            placeholder={placeholder}
            value={draft}
            onFocus={(event) => event.currentTarget.select()}
            onChange={(event) => {
              setDraft(event.currentTarget.value);
              setProblem("");
            }}
            onKeyDown={(event) => {
              // While someone writes Japanese, Enter picks a word.
              if (event.nativeEvent.isComposing) return;
              if (event.key === "Enter") {
                event.preventDefault();
                save(true);
              }
              if (event.key === "Escape") {
                // It only ends the editing, and doesn't close the window around it.
                event.stopPropagation();
                stop(true);
              }
            }}
            onBlur={() => {
              // Leaving with a text that isn't fine brings the old one back.
              if (problem || validate?.(draft.trim())) stop(false);
              else save(false);
            }}
            className={cn(
              box,
              "w-full min-w-0 bg-background ring-1 ring-input outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring aria-invalid:ring-destructive read-only:opacity-60",
            )}
          />
        </span>
      ) : (
        <button
          ref={button}
          type="button"
          disabled={disabled}
          aria-label={`${label}, ${value || placeholder}`}
          onClick={() => setDraft(value)}
          className={cn(
            box,
            "group/edit flex max-w-full cursor-text items-center gap-2 text-start transition-colors focus-visible:outline-hidden enabled:hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
          )}
        >
          <span className={cn("min-w-0 break-words", !value && "text-muted-foreground")}>{value || placeholder}</span>
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            // A mouse finds it by moving over the text. A finger needs to see it.
            className="size-[max(0.7em,0.875rem)] shrink-0 text-muted-foreground transition-opacity group-disabled/edit:hidden pointer-fine:opacity-0 pointer-fine:group-hover/edit:opacity-100 pointer-fine:group-focus-visible/edit:opacity-100 motion-reduce:transition-none"
          >
            <path d="m9.75 3.75 2.5 2.5M3 13l.6-2.7 7-7a1.27 1.27 0 0 1 1.8 0l.3.3a1.27 1.27 0 0 1 0 1.8l-7 7L3 13Z" />
          </svg>
        </button>
      )}
      <span id={id} role="alert" className="px-1.5 text-sm font-medium tracking-normal text-destructive empty:hidden">
        {problem}
      </span>
    </span>
  );
}
