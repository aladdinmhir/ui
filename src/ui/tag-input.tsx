"use client";

import { useState } from "react";
import { Combobox } from "@base-ui/react/combobox";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { cn } from "cn";
import {
  Field,
  labelClassName,
  type AccessibleName,
  type FieldProps,
  type TextCheck,
} from "@/components/ui/field-parts";
import { scrollClassName } from "@/components/ui/scroll";
import { search } from "@/components/ui/search";
import { ChipsBox } from "@/components/ui/chips";

export type TagInputProps = FieldProps &
  AccessibleName & {
    defaultValue?: readonly string[];
    /** The tags, when you control them with `onValueChange`. */
    value?: readonly string[];
    onValueChange?: (tags: string[]) => void;
    /** Shown while people type, so that they don't spell the same thing in two ways. */
    suggestions?: readonly string[];
    /** Checks every new one. Returns what's wrong with it, or nothing when it's fine. */
    validate?: TextCheck;
    placeholder?: string;
    /** Names the cross of each one for screen readers. */
    removeLabel?: (tag: string) => string;
    /** The name the tags are sent with. A form gets one entry for each. */
    name?: string;
    required?: boolean;
    disabled?: boolean;
  };

const isSame = (tag: string, other: string) => tag.toLowerCase() === other.toLowerCase();

/** Lets people write a few short words of their own. Enter or a comma adds one, and so does a pasted list. */
export function TagInput({
  defaultValue = [],
  value,
  onValueChange,
  suggestions = [],
  validate,
  placeholder = "Add a tag",
  removeLabel = (tag) => `Remove ${tag}`,
  label,
  "aria-label": ariaLabel,
  description,
  error,
  name,
  required,
  disabled,
  className,
}: TagInputProps) {
  const [ownTags, setOwnTags] = useState<readonly string[]>(defaultValue);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [problem, setProblem] = useState<string>();
  const tags = value ?? ownTags;

  const unused = suggestions.filter((suggestion) => !tags.some((tag) => isSame(tag, suggestion)));
  const found = search(unused.map((label) => ({ label })), text).slice(0, 50).map(({ label }) => label);

  function change(next: string[]) {
    setOwnTags(next);
    onValueChange?.(next);
  }

  /** What isn't fine stays in the box, so that people can fix it. */
  function add(texts: string[]) {
    const next = [...tags];
    let [rest, problem]: (string | undefined)[] = [""];
    for (const text of texts.map((text) => text.trim())) {
      if (!text || next.some((tag) => isSame(tag, text))) continue;
      const wrong = validate?.(text);
      if (wrong) [rest, problem] = [text, wrong];
      else next.push(text);
    }
    setText(rest ?? "");
    setProblem(problem);
    if (next.length > tags.length) change(next);
  }

  return (
    <Field name={name} disabled={disabled} description={description} error={error ?? problem} className={className}>
      <Combobox.Root<string, true>
        multiple
        items={found}
        // They are already searched.
        filter={null}
        value={[...tags]}
        onValueChange={(next, { reason }) => {
          change(next);
          if (reason === "item-press") setText("");
        }}
        inputValue={text}
        onInputValueChange={(next, details) => {
          // The list empties the box when it closes, but here the text still counts.
          if (details.reason === "input-clear") return details.cancel();
          if (next.includes(",")) return add(next.split(","));
          setText(next);
          setProblem(undefined);
        }}
        // Without anything to suggest, there is no list.
        open={open && found.length > 0}
        onOpenChange={setOpen}
        required={required}
      >
        {label != null && <FieldPrimitive.Label className={labelClassName}>{label}</FieldPrimitive.Label>}
        <ChipsBox
          aria-label={ariaLabel}
          chips={tags.map((tag) => ({ key: tag, label: tag }))}
          removeLabel={removeLabel}
          placeholder={placeholder}
          onKeyDown={(event) => {
            const isOnSuggestion = event.currentTarget.hasAttribute("aria-activedescendant");
            if (event.key !== "Enter" || event.nativeEvent.isComposing || isOnSuggestion || !text.trim()) return;
            // It adds the tag, and doesn't send the form yet.
            event.preventDefault();
            event.preventBaseUIHandler();
            setOpen(false);
            add([text]);
          }}
          onPaste={(event) => {
            const pieces = event.clipboardData.getData("text").split(/[,;\n\t]/);
            if (pieces.length < 2) return;
            event.preventDefault();
            add([text, ...pieces]);
          }}
          // What people typed isn't lost when they go on to the next field.
          onBlur={() => add([text])}
        />
        <Combobox.Portal>
          <Combobox.Positioner align="start" sideOffset={6} collisionPadding={8} className="z-50 outline-none">
            <Combobox.Popup
              className={cn(
                scrollClassName,
                "max-h-[min(16rem,var(--available-height))] w-(--anchor-width) min-w-48 max-w-(--available-width) scroll-py-1 overscroll-contain rounded-xl border border-border bg-popover text-popover-foreground shadow-lg outline-none",
                // It leaves right away, because what's in it changes with the tag.
                "transition-opacity duration-150 data-ending-style:transition-none data-starting-style:opacity-0 motion-reduce:transition-none",
              )}
            >
              <Combobox.List className="p-1">
                {(suggestion: string) => (
                  <Combobox.Item
                    key={suggestion}
                    value={suggestion}
                    className="flex min-h-9 cursor-pointer items-center rounded-md px-2.5 py-1.5 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:outline-hidden data-highlighted:-outline-offset-2"
                  >
                    {suggestion}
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
