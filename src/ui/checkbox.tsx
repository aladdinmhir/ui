"use client";

import { useState, type ReactNode } from "react";
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { CheckboxGroup as CheckboxGroupPrimitive } from "@base-ui/react/checkbox-group";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { Fieldset as FieldsetPrimitive } from "@base-ui/react/fieldset";
import { cn } from "cn";
import { Field, labelClassName, type AccessibleName, type FieldProps } from "@/components/ui/field-parts";

type BoxProps = Omit<
  CheckboxPrimitive.Root.Props,
  "children" | "className" | "render" | "nativeButton" | "aria-label"
>;

const optionClassName =
  "group/option flex w-fit cursor-pointer items-start gap-2.5 py-0.5 text-sm font-medium text-foreground select-none data-disabled:cursor-not-allowed data-disabled:opacity-50";

/** The mark draws itself when the box is ticked, and the box bounces back when it's let go. */
function Box(props: BoxProps & { "aria-label"?: string }) {
  const line =
    "transition-[stroke-dashoffset] duration-200 ease-out [stroke-dashoffset:1.1] motion-reduce:transition-none";

  return (
    <CheckboxPrimitive.Root
      className={cn(
        "group/box grid size-5 shrink-0 cursor-[inherit] place-items-center rounded-md border-[1.5px] border-input bg-background text-primary-foreground",
        "transition-[background-color,border-color,scale] duration-200 ease-[cubic-bezier(0.3,1.9,0.5,1)] active:scale-85 group-active/option:scale-85 motion-reduce:transition-none",
        "data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary data-invalid:border-destructive",
        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      )}
      {...props}
    >
      <svg
        aria-hidden
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4"
      >
        <path
          d="m3.5 8.5 3 3 6-7"
          pathLength="1"
          strokeDasharray="1 2"
          className={cn(line, "group-data-checked/box:[stroke-dashoffset:0]")}
        />
        <path
          d="M4 8h8"
          pathLength="1"
          strokeDasharray="1 2"
          className={cn(line, "group-data-indeterminate/box:[stroke-dashoffset:0]")}
        />
      </svg>
    </CheckboxPrimitive.Root>
  );
}

export type CheckboxProps = Omit<BoxProps, "parent"> & FieldProps & AccessibleName;

/** One box to tick, for something that is only sent later. For a switch that counts right away, use `Switch`. */
export function Checkbox({
  label,
  "aria-label": ariaLabel,
  description,
  error,
  name,
  disabled,
  className,
  ...props
}: CheckboxProps) {
  return (
    <Field
      name={name}
      disabled={disabled}
      description={description}
      error={error}
      // Help text and errors start where the label starts.
      className={cn("gap-0.5 [&>:not(:first-child)]:pl-7.5", className)}
    >
      {label != null ? (
        <FieldPrimitive.Label className={optionClassName}>
          <Box {...props} />
          <span>{label}</span>
        </FieldPrimitive.Label>
      ) : (
        <Box aria-label={ariaLabel} {...props} />
      )}
    </Field>
  );
}

export interface CheckboxOption<Value extends string = string> {
  value: Value;
  label: ReactNode;
  /** A short line under the label. */
  description?: ReactNode;
  disabled?: boolean;
}

export type CheckboxGroupProps<Value extends string = string> = FieldProps &
  AccessibleName & {
    /** The choices, in the order they should appear. */
    options: readonly CheckboxOption<Value>[];
    /** Ticked at the start. */
    defaultValue?: readonly NoInfer<Value>[];
    /** The ticked ones, when you control them with `onValueChange`. */
    value?: readonly NoInfer<Value>[];
    onValueChange?: (value: Value[]) => void;
    /** Adds a box on top that ticks them all, with this text next to it. */
    selectAll?: ReactNode;
    /** The name the ticked values are sent with. */
    name?: string;
    disabled?: boolean;
  };

/** A list where people can tick as many as they like. */
export function CheckboxGroup<const Value extends string = string>({
  options,
  defaultValue = [],
  value,
  onValueChange,
  selectAll,
  label,
  "aria-label": ariaLabel,
  description,
  error,
  name,
  disabled,
  className,
}: CheckboxGroupProps<Value>) {
  const [ownValue, setOwnValue] = useState<readonly string[]>(defaultValue);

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
          <CheckboxGroupPrimitive
            // Not a copy of it. Base UI would take that for a change, and hide the error of a form.
            value={(value ?? ownValue) as string[]}
            onValueChange={(next) => {
              setOwnValue(next);
              onValueChange?.(next as Value[]);
            }}
            allValues={options.map((option) => option.value)}
          />
        }
        className="flex flex-col gap-2"
      >
        {label != null && (
          <FieldsetPrimitive.Legend className={labelClassName}>{label}</FieldsetPrimitive.Legend>
        )}
        {selectAll != null && (
          <FieldPrimitive.Item>
            <FieldPrimitive.Label className={optionClassName}>
              <Box parent />
              <span>{selectAll}</span>
            </FieldPrimitive.Label>
          </FieldPrimitive.Item>
        )}
        {options.map((option) => (
          <FieldPrimitive.Item
            key={option.value}
            disabled={option.disabled}
            className={cn("relative w-fit", selectAll != null && "ml-7.5")}
          >
            {/* The label covers the line under it too, so pressing that works as well. */}
            <FieldPrimitive.Label className={cn(optionClassName, "after:absolute after:inset-0")}>
              <Box value={option.value} />
              <span>{option.label}</span>
            </FieldPrimitive.Label>
            {/* Doesn't fade with the rest, because it often says why this one is off. */}
            {option.description != null && (
              <FieldPrimitive.Description className="pl-7.5 text-sm text-muted-foreground">
                {option.description}
              </FieldPrimitive.Description>
            )}
          </FieldPrimitive.Item>
        ))}
      </FieldsetPrimitive.Root>
    </Field>
  );
}
