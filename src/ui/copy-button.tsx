"use client";

import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { cn } from "cn";
import { Button, type ButtonVariant } from "@/components/ui/button";
import {
  controlClassName,
  Field,
  labelClassName,
  type AccessibleName,
  type FieldProps,
} from "@/components/ui/field-parts";

/** Puts a text in the clipboard. Says whether it worked. */
async function copyText(text: string, near: HTMLElement) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Pages without https don't get the new way. The old one copies what is selected in a text box.
    const box = document.createElement("textarea");
    box.value = text;
    box.style.cssText = "position:fixed;opacity:0";
    // Next to the button, because an open dialog lets nothing outside of it have the focus.
    near.after(box);
    box.select();
    const worked = document.execCommand("copy");
    box.remove();
    near.focus();
    return worked;
  }
}

export interface CopyButtonProps {
  /** What ends up in the clipboard. */
  value: string;
  /** The text of the button. Without it, there is only an icon. */
  children?: ReactNode;
  /** Names the button for screen readers when there is only an icon. */
  label?: string;
  /** Shown for two seconds after it worked. Translate these with the rest of your app. */
  copiedLabel?: string;
  /** Shown when the browser doesn't allow it. */
  failedLabel?: string;
  /** Runs after it worked. */
  onCopied?: () => void;
  variant?: ButtonVariant;
  size?: "sm" | "default" | "lg";
  className?: string;
}

/** Copies a text, and says so. */
export function CopyButton({
  value,
  children,
  label = "Copy",
  copiedLabel = "Copied",
  failedLabel = "Couldn’t copy",
  onCopied,
  variant = children == null ? "ghost" : "outline",
  size,
  className,
}: CopyButtonProps) {
  // A new object each time, so that copying again starts the two seconds from the beginning.
  const [result, setResult] = useState<{ worked: boolean }>();
  const message = result && (result.worked ? copiedLabel : failedLabel);

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(undefined), 2000);
    return () => clearTimeout(timer);
  }, [result]);

  async function copy({ currentTarget: button }: MouseEvent<HTMLElement>) {
    const worked = await copyText(value, button);
    setResult({ worked });
    if (worked) onCopied?.();
  }

  /** What the button shows, one on top of the other. Because of the hidden ones, it keeps its size. */
  const sides = [
    {
      text: children,
      isShown: !result,
      lines: (
        <>
          <rect x="5.75" y="5.75" width="7.75" height="7.75" rx="1.75" />
          <path d="M10.25 3.4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5c0 .55.36 1.03.9 1.25" />
        </>
      ),
    },
    { text: copiedLabel, isShown: result?.worked === true, lines: <path d="m3.5 8.5 3 3 6-7" /> },
    // This one can be longer, so it only takes up room when it's needed.
    ...(result?.worked === false ? [{ text: failedLabel, isShown: true, lines: <path d="m4 4 8 8m0-8-8 8" /> }] : []),
  ];

  const face = (
    <span className="grid place-items-center *:col-start-1 *:row-start-1">
      {sides.map(({ text, isShown, lines }, index) => (
        <span
          key={index}
          className={cn(
            "inline-flex items-center gap-2 transition-[opacity,visibility] duration-150 motion-reduce:transition-none",
            !isShown && "invisible opacity-0",
          )}
        >
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {lines}
          </svg>
          {children != null && text}
        </span>
      ))}
    </span>
  );

  return (
    <>
      {children == null ? (
        <Button variant={variant} size="icon" aria-label={label} onClick={copy} className={className}>
          {face}
        </Button>
      ) : (
        <Button variant={variant} size={size} onClick={copy} className={className}>
          {face}
        </Button>
      )}
      <span role="status" className="sr-only">
        {message}
      </span>
    </>
  );
}

export type CopyFieldProps = Omit<FieldProps, "error"> &
  AccessibleName &
  Pick<CopyButtonProps, "copiedLabel" | "failedLabel" | "onCopied"> & {
    /** The text that people can copy, like a link or a key. */
    value: string;
    /** Names the button for screen readers. */
    copyLabel?: string;
  };

/** A text to copy, with a button for it at the end. */
export function CopyField({
  label,
  "aria-label": ariaLabel,
  description,
  value,
  copyLabel = "Copy",
  className,
  ...props
}: CopyFieldProps) {
  return (
    <Field description={description} className={className}>
      {label != null && <FieldPrimitive.Label className={labelClassName}>{label}</FieldPrimitive.Label>}
      <div className="relative">
        <FieldPrimitive.Control
          aria-label={ariaLabel}
          readOnly
          value={value}
          // One press selects all of it, for people who copy with the keyboard.
          onFocus={(event) => event.currentTarget.select()}
          className={cn(controlClassName, "ps-3 pe-11 text-ellipsis")}
        />
        <CopyButton
          value={value}
          label={copyLabel}
          className="absolute inset-y-1 end-1 size-8 rounded-md text-muted-foreground"
          {...props}
        />
      </div>
    </Field>
  );
}
