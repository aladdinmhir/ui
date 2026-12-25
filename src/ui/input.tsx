"use client";

import type { ComponentProps } from "react";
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

export type InputProps = Omit<
  ComponentProps<typeof FieldPrimitive.Control>,
  "className" | "aria-label" | "render"
> &
  FieldProps &
  AccessibleName & {
    validate?: TextCheck;
    /** Classes for the text box itself. `className` goes on the wrapper. */
    inputClassName?: string;
  };

/** A single-line text box with its label, help text and error message. */
export function Input({
  label,
  description,
  error,
  validate,
  name,
  disabled,
  className,
  inputClassName,
  ...props
}: InputProps) {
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
      <FieldPrimitive.Control
        className={cn(controlClassName, "px-3 placeholder:text-muted-foreground", inputClassName)}
        {...props}
      />
    </Field>
  );
}
