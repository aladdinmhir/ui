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
import { scrollClassName } from "@/components/ui/scroll";

export type TextareaProps = Omit<ComponentProps<"textarea">, "className" | "aria-label"> &
  FieldProps &
  AccessibleName & {
    validate?: TextCheck;
    /** Classes for the text box itself. `className` goes on the wrapper. */
    inputClassName?: string;
  };

/** A text box for more than one line. It grows with the text. */
export function Textarea({
  label,
  "aria-label": ariaLabel,
  description,
  error,
  validate,
  id,
  name,
  disabled,
  className,
  inputClassName,
  ...props
}: TextareaProps) {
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
        // Goes here and not to the box below, so that the label knows it.
        id={id}
        aria-label={ariaLabel}
        render={<textarea {...props} />}
        className={cn(
          controlClassName,
          scrollClassName,
          "field-sizing-content h-auto max-h-60 min-h-20 resize-none px-3 py-2 leading-normal placeholder:text-muted-foreground",
          inputClassName,
        )}
      />
    </Field>
  );
}
