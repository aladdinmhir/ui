"use client";

import { useRef } from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field";
import { Field, labelClassName, type AccessibleName, type FieldProps } from "@/components/ui/field-parts";

export type NumberInputProps = Omit<
  NumberFieldPrimitive.Root.Props,
  "children" | "className" | "render" | "aria-label"
> &
  FieldProps &
  AccessibleName & {
    placeholder?: string;
    /** Name of the minus button. Translate it with the rest of your app. */
    decreaseLabel?: string;
    /** Name of the plus button. */
    increaseLabel?: string;
  };

const buttonClassName =
  "m-0.75 grid w-8 shrink-0 cursor-pointer place-items-center rounded-md bg-secondary text-secondary-foreground transition-[background-color,scale] duration-150 select-none not-data-disabled:hover:bg-[color-mix(in_oklab,var(--secondary),var(--foreground)_10%)] not-data-disabled:active:scale-90 data-disabled:cursor-not-allowed data-disabled:opacity-40 motion-reduce:transition-none";

/** A number with a minus and a plus next to it. Typing works too. */
export function NumberInput({
  placeholder,
  decreaseLabel = "Decrease",
  increaseLabel = "Increase",
  step = 1,
  // The arrow keys with Alt and with Shift. Base UI goes by 0.1 and by 10, which ends up between two steps.
  smallStep = step === "any" ? undefined : step,
  largeStep = step === "any" ? undefined : step * 10,
  onValueChange,
  label,
  "aria-label": ariaLabel,
  description,
  error,
  name,
  disabled,
  className,
  ...props
}: NumberInputProps) {
  const input = useRef<HTMLInputElement>(null);

  /** The number hops the way it goes: up when there is more, down when there is less. */
  function hop(direction: number) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    input.current?.animate([{ translate: `0 ${direction * 0.3}rem` }, { translate: "0 0" }], {
      duration: 250,
      easing: "cubic-bezier(0.3, 1.9, 0.5, 1)",
    });
  }

  return (
    <Field
      name={name}
      disabled={disabled}
      description={description}
      error={error}
      className={className}
    >
      {label != null && (
        <FieldPrimitive.Label className={labelClassName}>{label}</FieldPrimitive.Label>
      )}
      <NumberFieldPrimitive.Root
        step={step}
        smallStep={smallStep}
        largeStep={largeStep}
        onValueChange={(value, details) => {
          onValueChange?.(value, details);
          if (details.direction && !details.isCanceled) hop(details.direction);
        }}
        {...props}
      >
        <NumberFieldPrimitive.Group className="flex h-10 w-full rounded-lg border border-input bg-background transition-[border-color,box-shadow] duration-150 has-[input:focus-visible]:border-ring has-[input:focus-visible]:outline-hidden has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/25 data-disabled:opacity-50 data-invalid:border-destructive data-invalid:has-[input:focus-visible]:ring-destructive/25 motion-reduce:transition-none">
          <NumberFieldPrimitive.Decrement aria-label={decreaseLabel} className={buttonClassName}>
            <svg aria-hidden viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" className="size-4">
              <path d="M4 8h8" />
            </svg>
          </NumberFieldPrimitive.Decrement>
          <NumberFieldPrimitive.Input
            ref={input}
            aria-label={ariaLabel}
            placeholder={placeholder}
            className="w-full min-w-0 bg-transparent px-1 text-center text-base font-semibold text-foreground tabular-nums outline-none placeholder:font-normal placeholder:text-muted-foreground data-disabled:cursor-not-allowed sm:text-sm"
          />
          <NumberFieldPrimitive.Increment aria-label={increaseLabel} className={buttonClassName}>
            <svg aria-hidden viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" className="size-4">
              <path d="M8 4v8M4 8h8" />
            </svg>
          </NumberFieldPrimitive.Increment>
        </NumberFieldPrimitive.Group>
      </NumberFieldPrimitive.Root>
    </Field>
  );
}
