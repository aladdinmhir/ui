"use client";

import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { cn } from "cn";
import { Field, labelClassName, type AccessibleName, type FieldProps } from "@/components/ui/field-parts";

export type SliderProps<Value extends number | readonly number[] = number> = Omit<
  SliderPrimitive.Root.Props<Value>,
  "children" | "className" | "render" | "aria-label" | "orientation" | "thumbAlignment"
> &
  FieldProps &
  AccessibleName & {
    /** The names of the two thumbs of a range, for screen readers. */
    thumbLabels?: readonly [string, string];
  };

/** Picks a number by dragging, or a range when you give it two numbers. */
export function Slider<Value extends number | readonly number[] = number>({
  thumbLabels = ["From", "To"],
  label,
  "aria-label": ariaLabel,
  description,
  error,
  name,
  disabled,
  className,
  ...props
}: SliderProps<Value>) {
  const { min = 0, max = 100, step = 1 } = props;
  const start = props.value ?? props.defaultValue ?? min;
  const isRange = typeof start === "object";
  const thumbs = isRange ? start.map((_, index) => index) : [0];

  return (
    <Field
      name={name}
      disabled={disabled}
      description={description}
      error={error}
      className={className}
    >
      <SliderPrimitive.Root<Value>
        aria-label={isRange ? ariaLabel : undefined}
        // A tenth of the way, in whole steps. Base UI always goes by ten, and gets stuck when a step is larger.
        largeStep={Math.max(Math.round((max - min) / 10 / step), 1) * step}
        {...props}
      >
        {label != null && (
          <div className="mb-1 flex items-center justify-between gap-4">
            <SliderPrimitive.Label className={cn(labelClassName, "cursor-default")}>{label}</SliderPrimitive.Label>
            <SliderPrimitive.Value className="text-sm font-medium text-muted-foreground tabular-nums" />
          </div>
        )}
        {/* The bar is a little longer than the way of the thumb, so the thumb never sticks out. */}
        <SliderPrimitive.Control
          // Fingers move the thumb, and not the `Drawer` it may be in.
          data-base-ui-swipe-ignore=""
          className="flex w-full cursor-pointer touch-none items-center px-3 py-2 select-none data-disabled:cursor-not-allowed data-disabled:opacity-50"
        >
          <SliderPrimitive.Track className="relative h-2.5 w-full before:absolute before:-inset-x-3 before:inset-y-0 before:rounded-full before:bg-secondary forced-colors:before:border">
            <SliderPrimitive.Indicator
              className={cn(
                "bg-primary forced-colors:bg-[Highlight]",
                !isRange &&
                  "before:absolute before:inset-y-0 before:-start-3 before:w-4 before:rounded-s-full before:bg-primary forced-colors:before:bg-[Highlight]",
              )}
            />
            {thumbs.map((index) => (
              <SliderPrimitive.Thumb
                key={index}
                index={index}
                aria-label={isRange ? thumbLabels[index] : ariaLabel}
                // Base UI adds English words to it, and the labels already say which end it is.
                getAriaValueText={(text) => text}
                className={({ dragging, activeThumbIndex }) =>
                  cn("group/thumb grid size-6 place-items-center outline-none", dragging && activeThumbIndex === index && "is-held z-1")
                }
              >
                {/* It stretches while it's held, just like the thumb of `Switch`. */}
                <span className="size-6 rounded-full border-[0.4375rem] border-primary bg-background transition-[width,border-width] duration-200 ease-[cubic-bezier(0.3,1.4,0.5,1)] group-has-focus-visible/thumb:outline-hidden group-has-focus-visible/thumb:ring-2 group-has-focus-visible/thumb:ring-ring group-has-focus-visible/thumb:ring-offset-2 group-has-focus-visible/thumb:ring-offset-background group-[.is-held]/thumb:w-8 group-[.is-held]/thumb:border-[0.3125rem] motion-reduce:transition-none" />
              </SliderPrimitive.Thumb>
            ))}
          </SliderPrimitive.Track>
        </SliderPrimitive.Control>
      </SliderPrimitive.Root>
    </Field>
  );
}
