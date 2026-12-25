"use client";

import type { ReactNode } from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { Fieldset as FieldsetPrimitive } from "@base-ui/react/fieldset";
import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cn } from "cn";
import { Field, labelClassName, type AccessibleName, type FieldProps } from "@/components/ui/field-parts";

export interface RadioOption<Value extends string = string> {
  value: Value;
  label: ReactNode;
  /** A short line under the label. */
  description?: ReactNode;
  /** Something short on the right, like a price. Only cards show it. */
  hint?: ReactNode;
  disabled?: boolean;
}

export type RadioGroupProps<Value extends string = string> = FieldProps &
  AccessibleName & {
    /** The choices, in the order they should appear. */
    options: readonly RadioOption<Value>[];
    /** Picked at the start. Must be the value of one of the `options`. */
    defaultValue?: NoInfer<Value>;
    /** The picked value, when you control it with `onValueChange`. `null` is nothing yet. */
    value?: NoInfer<Value> | null;
    onValueChange?: (value: Value) => void;
    /** `cards` gives every choice a box of its own, side by side when there is room. */
    variant?: "list" | "cards";
    /** The name the picked value is sent with. */
    name?: string;
    required?: boolean;
    disabled?: boolean;
  };

/** Picks one of a few options that are all in view. */
export function RadioGroup<const Value extends string = string>({
  options,
  variant = "list",
  onValueChange,
  label,
  "aria-label": ariaLabel,
  description,
  error,
  name,
  disabled,
  className,
  ...props
}: RadioGroupProps<Value>) {
  const cards = variant === "cards";

  return (
    <Field
      name={name}
      disabled={disabled}
      description={description}
      error={error}
      className={className}
    >
      <FieldsetPrimitive.Root
        aria-label={ariaLabel}
        disabled={disabled}
        render={
          <RadioGroupPrimitive<Value | null>
            onValueChange={(value) => value != null && onValueChange?.(value)}
            {...props}
          />
        }
        className="flex flex-col gap-2"
      >
        {label != null && (
          <FieldsetPrimitive.Legend className={labelClassName}>{label}</FieldsetPrimitive.Legend>
        )}
        <div
          className={
            cards
              ? "grid grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] gap-2"
              : "flex flex-col gap-2"
          }
        >
          {options.map((option) => (
            <FieldPrimitive.Item
              key={option.value}
              disabled={option.disabled}
              className={cn(
                "group/option relative",
                cards
                  ? "rounded-xl border border-border bg-card p-4 text-card-foreground transition-[background-color,color,scale] duration-150 not-data-disabled:hover:bg-accent not-data-disabled:active:scale-[0.985] has-data-checked:border-primary has-data-checked:bg-primary! has-data-checked:text-primary-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background motion-reduce:transition-none motion-reduce:active:scale-100"
                  : "w-fit",
              )}
            >
              {/* The label covers the whole choice, so pressing it anywhere works. */}
              <FieldPrimitive.Label className="flex cursor-pointer items-start gap-2.5 py-0.5 text-sm font-medium select-none after:absolute after:inset-0 after:rounded-xl data-disabled:cursor-not-allowed data-disabled:opacity-50">
                <RadioPrimitive.Root
                  value={option.value}
                  className={cn(
                    "grid size-5 shrink-0 cursor-[inherit] place-items-center rounded-full border-[1.5px] border-input bg-background focus-visible:outline-hidden",
                    "transition-[background-color,border-color,scale] duration-200 ease-[cubic-bezier(0.3,1.9,0.5,1)] group-active/option:scale-85 motion-reduce:transition-none data-invalid:border-destructive",
                    cards
                      ? "data-checked:border-primary-foreground data-checked:bg-primary-foreground"
                      : "data-checked:border-primary data-checked:bg-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  )}
                >
                  <RadioPrimitive.Indicator
                    keepMounted
                    className={cn(
                      "size-2 rounded-full forced-colors:bg-[CanvasText] transition-[scale] duration-300 ease-[cubic-bezier(0.3,1.9,0.5,1)] data-unchecked:scale-0 motion-reduce:transition-none",
                      cards ? "bg-primary" : "bg-primary-foreground",
                    )}
                  />
                </RadioPrimitive.Root>
                <span className="min-w-0 flex-1">{option.label}</span>
                {cards && option.hint != null && (
                  <span className="shrink-0 font-semibold tabular-nums">{option.hint}</span>
                )}
              </FieldPrimitive.Label>
              {/* Doesn't fade with the rest, because it often says why this one is off. */}
              {option.description != null && (
                <FieldPrimitive.Description
                  className={cn(
                    "pl-7.5 text-sm text-pretty text-muted-foreground",
                    cards && "group-has-data-checked/option:text-primary-foreground/75",
                  )}
                >
                  {option.description}
                </FieldPrimitive.Description>
              )}
            </FieldPrimitive.Item>
          ))}
        </div>
      </FieldsetPrimitive.Root>
    </Field>
  );
}
