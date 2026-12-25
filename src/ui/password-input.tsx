"use client";

import { useState, type ComponentProps, type KeyboardEvent } from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
// Base UI still calls this one a preview, so read its changelog before you update.
import { PasswordFieldPreview as PasswordPrimitive } from "@base-ui/react/password-field";
import { cn } from "cn";
import {
  controlClassName,
  Field,
  labelClassName,
  type AccessibleName,
  type FieldProps,
  type TextCheck,
} from "@/components/ui/field-parts";

export type PasswordInputProps = Omit<
  ComponentProps<typeof PasswordPrimitive.Input>,
  "className" | "aria-label" | "render" | "type"
> &
  FieldProps &
  AccessibleName & {
    disabled?: boolean;
    validate?: TextCheck;
    /** Classes for the text box itself. `className` goes on the wrapper. */
    inputClassName?: string;
    /** Name of the eye button. Translate it with the rest of your app. */
    showLabel?: string;
    /** Shown in the box while Caps Lock is on. */
    capsLockLabel?: string;
  };

/** A password box that can show what was typed and says when Caps Lock is on. */
export function PasswordInput({
  label,
  description,
  error,
  validate,
  name,
  disabled,
  className,
  inputClassName,
  showLabel = "Show password",
  capsLockLabel = "Caps Lock is on",
  ...props
}: PasswordInputProps) {
  const [capsLock, setCapsLock] = useState(false);
  // Browsers only tell with a key press, so it can't show up any earlier.
  const checkCapsLock = (event: KeyboardEvent) => setCapsLock(event.getModifierState("CapsLock"));

  return (
    <Field
      name={name}
      disabled={disabled}
      description={description}
      error={error}
      validate={validate}
      className={className}
    >
      {label != null && (
        <FieldPrimitive.Label className={labelClassName}>{label}</FieldPrimitive.Label>
      )}
      <PasswordPrimitive.Root>
        <div
          className="relative"
          onKeyDown={checkCapsLock}
          onKeyUp={checkCapsLock}
          onBlur={() => setCapsLock(false)}
        >
          <PasswordPrimitive.Input
            className={cn(
              controlClassName,
              "pl-3 placeholder:text-muted-foreground",
              inputClassName,
              capsLock ? "pr-40" : "pr-11",
            )}
            {...props}
          />
          <span
            role="status"
            className="pointer-events-none absolute inset-y-0 right-11 flex items-center text-xs font-semibold text-muted-foreground"
          >
            {capsLock && capsLockLabel}
          </span>
          <PasswordPrimitive.Toggle
            aria-label={showLabel}
            className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors focus-visible:outline-hidden focus-visible:-outline-offset-2 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-disabled:pointer-events-none data-disabled:opacity-50 motion-reduce:transition-none"
          >
            <PasswordPrimitive.ToggleIndicator className="group/eye">
              <EyeIcon />
            </PasswordPrimitive.ToggleIndicator>
          </PasswordPrimitive.Toggle>
        </div>
      </PasswordPrimitive.Root>
    </Field>
  );
}

/** The line through the eye draws itself back in when the password is hidden again. */
function EyeIcon() {
  const line =
    "transition-[stroke-dashoffset] duration-200 group-data-revealed/eye:[stroke-dashoffset:1] motion-reduce:transition-none";

  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" className="size-5">
      <path d="M2 10s2.9-5.25 8-5.25S18 10 18 10s-2.9 5.25-8 5.25S2 10 2 10Z" strokeLinejoin="round" />
      <circle cx="10" cy="10" r="2.25" />
      {/* A gap in the box's own color keeps the line apart from the eye. */}
      <path d="m3.5 3.5 13 13" pathLength="1" strokeDasharray="1" strokeWidth="5" className={cn(line, "stroke-background")} />
      <path d="m3.5 3.5 13 13" pathLength="1" strokeDasharray="1" className={line} />
    </svg>
  );
}
