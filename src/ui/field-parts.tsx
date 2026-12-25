"use client";

import type { ReactNode } from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { cn } from "cn";

/**
 * Every form control needs a name that screen readers can announce, so the
 * types ask for a visible `label` or, when there is no room for one, an
 * `aria-label`.
 */
export type AccessibleName =
  | { label: ReactNode; "aria-label"?: never }
  | { label?: never; "aria-label": string };

export interface FieldProps {
  /** Help text shown under the control. */
  description?: ReactNode;
  /** Error message. Also marks the control as invalid. */
  error?: ReactNode;
  /** Classes for the wrapper around the label, control and messages. */
  className?: string;
}

/**
 * Checks what someone typed when Base UI's `Form` is submitted, and again while
 * they fix it. Returns the message to show, or nothing when it's fine.
 */
export type TextCheck = (value: string) => string | undefined;

interface FieldRootProps extends FieldProps {
  name?: string;
  disabled?: boolean;
  validate?: TextCheck;
  /**
   * Gives the help text the id `<messagesId>-description` and the error `<messagesId>-error`. Only
   * for controls that link to them by hand.
   */
  messagesId?: string;
  children: ReactNode;
}

export const labelClassName =
  "w-fit text-sm font-semibold text-foreground data-disabled:opacity-50";

/** Shared look of the boxes people type in or pick from. */
export const controlClassName =
  "h-10 w-full min-w-0 rounded-lg border border-input bg-background text-base text-foreground focus-visible:outline-hidden transition-[border-color,box-shadow] duration-150 sm:text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 data-invalid:border-destructive data-invalid:focus-visible:ring-destructive/25 data-disabled:cursor-not-allowed data-disabled:opacity-50 motion-reduce:transition-none";

/**
 * A form that is reset unticks its boxes without telling React, and React resets a form by itself
 * after a form action. They would still look ticked, but not be sent. This sends what they show.
 */
export function keepTicks(root: HTMLElement | null) {
  const form = root?.closest("form");
  if (!root || !form) return;

  const keep = () =>
    // The form changes them right after this, and your own `onReset` may do so too.
    setTimeout(() => {
      // Base UI puts the real box, which nobody sees, right behind the one it shows.
      for (const box of root.querySelectorAll<HTMLInputElement>("[role] + [type=checkbox], [role] + [type=radio]"))
        box.checked = box.previousElementSibling!.hasAttribute("data-checked");
    });

  form.addEventListener("reset", keep);
  return () => form.removeEventListener("reset", keep);
}

/** Lays out a control with its messages and links them for screen readers. */
export function Field({
  name,
  disabled,
  description,
  error,
  validate,
  messagesId,
  className,
  children,
}: FieldRootProps) {
  const hasError = error != null && error !== false && error !== "";
  const errorId = messagesId && `${messagesId}-error`;

  return (
    <FieldPrimitive.Root
      ref={keepTicks}
      name={name}
      disabled={disabled}
      // Left undefined without an error, so native validation still works.
      invalid={hasError || undefined}
      validate={validate && ((value) => validate(String(value ?? "")))}
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      {children}
      {description != null && (
        <FieldPrimitive.Description
          id={messagesId && `${messagesId}-description`}
          className="text-sm text-muted-foreground"
        >
          {description}
        </FieldPrimitive.Description>
      )}
      {hasError ? (
        <FieldPrimitive.Error id={errorId} match className="text-sm font-medium text-destructive">
          {error}
        </FieldPrimitive.Error>
      ) : (
        // Filled in by checks such as `required` inside Base UI's `Form`.
        <FieldPrimitive.Error id={errorId} className="text-sm font-medium text-destructive" />
      )}
    </FieldPrimitive.Root>
  );
}
