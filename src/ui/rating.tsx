"use client";

import { useState } from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { Fieldset as FieldsetPrimitive } from "@base-ui/react/fieldset";
import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cn } from "cn";
import { Field, labelClassName, type AccessibleName, type FieldProps } from "@/components/ui/field-parts";

const star =
  "M12 3.4c.36 0 .7.2.86.54l2.16 4.4 4.86.72c.8.12 1.1 1.1.53 1.66l-3.5 3.42.82 4.83c.14.78-.69 1.39-1.4 1.02L12 17.7l-4.33 2.3c-.71.36-1.54-.25-1.4-1.03l.82-4.83-3.5-3.42a.97.97 0 0 1 .53-1.66l4.86-.71 2.16-4.4c.17-.35.5-.55.86-.55Z";

export type RatingProps = FieldProps &
  AccessibleName & {
    /** How many stars there are. */
    count?: number;
    defaultValue?: number;
    /** The number of stars, when you control it with `onValueChange`. `null` is nothing yet. */
    value?: number | null;
    onValueChange?: (stars: number) => void;
    /** What each number means, like `["Bad", "Okay", "Good"]`. It shows up next to the stars. */
    words?: readonly string[];
    /** What screen readers say for each star. Translate it with the rest of your app. */
    starLabel?: (stars: number) => string;
    /** The name the number is sent with. */
    name?: string;
    required?: boolean;
    disabled?: boolean;
  };

/** Lets people give one to five stars. */
export function Rating({
  count = 5,
  defaultValue,
  value,
  onValueChange,
  words,
  starLabel = (stars) => (stars === 1 ? "1 star" : `${stars} stars`),
  required,
  label,
  "aria-label": ariaLabel,
  description,
  error,
  name,
  disabled,
  className,
}: RatingProps) {
  const [ownValue, setOwnValue] = useState<number | null>(defaultValue ?? null);
  /** The star under the mouse. */
  const [over, setOver] = useState<number>();
  const picked = value === undefined ? ownValue : value;
  const shown = over ?? picked ?? 0;

  return (
    <Field name={name} disabled={disabled} description={description} error={error} className={className}>
      <FieldsetPrimitive.Root
        aria-label={ariaLabel}
        disabled={disabled}
        render={
          <RadioGroupPrimitive<number | null>
            value={picked}
            required={required}
            onValueChange={(stars) => {
              if (stars == null) return;
              setOwnValue(stars);
              onValueChange?.(stars);
            }}
          />
        }
        className="flex flex-col gap-1"
      >
        {label != null && <FieldsetPrimitive.Legend className={labelClassName}>{label}</FieldsetPrimitive.Legend>}
        <div className="flex flex-wrap items-center gap-x-3">
          <div className="-ms-1.5 flex" onPointerLeave={() => setOver(undefined)}>
            {Array.from({ length: count }, (_, index) => index + 1).map((stars) => (
              <FieldPrimitive.Item key={stars} disabled={disabled}>
                <FieldPrimitive.Label
                  // A finger can't look before it picks, so only a mouse shows it in advance.
                  onPointerEnter={(event) => event.pointerType === "mouse" && !disabled && setOver(stars)}
                  className="group/star block cursor-pointer p-1.5 data-disabled:cursor-not-allowed data-disabled:opacity-50"
                >
                  <RadioPrimitive.Root
                    value={stars}
                    aria-label={words?.[stars - 1] ? `${starLabel(stars)}, ${words[stars - 1]}` : starLabel(stars)}
                    className="block cursor-[inherit] rounded-md transition-[scale] duration-150 focus-visible:outline-hidden group-active/star:scale-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
                  >
                    <svg
                      aria-hidden
                      viewBox="0 0 24 24"
                      strokeWidth="1.5"
                      className={cn(
                        "size-7 transition-[fill,stroke] duration-150 motion-reduce:transition-none",
                        stars <= shown
                          ? "fill-primary stroke-primary forced-colors:fill-[Highlight] forced-colors:stroke-[Highlight]"
                          : "fill-transparent stroke-input forced-colors:stroke-[CanvasText]",
                      )}
                    >
                      <path d={star} />
                    </svg>
                  </RadioPrimitive.Root>
                </FieldPrimitive.Label>
              </FieldPrimitive.Item>
            ))}
          </div>
          {words && (
            // The names of the stars say it already.
            <span aria-hidden className="text-sm font-medium text-muted-foreground">
              {words[shown - 1]}
            </span>
          )}
        </div>
      </FieldsetPrimitive.Root>
    </Field>
  );
}

export interface StarsProps {
  /** The average, like 4.3. The last star is only partly filled. */
  value: number;
  /** How many there are at most. */
  count?: number;
  /** How many people gave one. */
  votes?: number;
  /** What screen readers say. Translate it with the rest of your app. */
  label?: (value: string, count: number, votes?: string) => string;
  /** The language of the numbers, like "de". */
  locale?: string;
  className?: string;
}

/** Shows what others gave. */
export function Stars({
  value,
  count = 5,
  votes,
  label = (value, count, votes) => `${value} out of ${count} stars${votes ? `, from ${votes} people` : ""}`,
  locale = "en",
  className,
}: StarsProps) {
  const average = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value);
  const people = votes === undefined ? undefined : new Intl.NumberFormat(locale).format(votes);
  return (
    <span className={cn("inline-flex items-center gap-2 text-sm text-foreground", className)}>
      <span className="sr-only">{label(average, count, people)}</span>
      <span aria-hidden className="flex gap-1">
        {Array.from({ length: count }, (_, index) => {
          /** How wide the filled part of this star is. A whole one is 18. */
          const width = 18 * Math.min(Math.max(value - index, 0), 1);
          return (
            <svg key={index} viewBox="3 3 18 18" className="size-3.5 shrink-0 rtl:-scale-x-100">
              <path d={star} className="fill-foreground/20 forced-colors:fill-[GrayText]" />
              <svg x="3" y="3" width={width} height="18" viewBox={`3 3 ${width} 18`}>
                <path d={star} className="fill-primary forced-colors:fill-[Highlight]" />
              </svg>
            </svg>
          );
        })}
      </span>
      <span aria-hidden className="font-semibold tabular-nums">
        {average}
      </span>
      {people && (
        <span aria-hidden className="text-muted-foreground tabular-nums">
          ({people})
        </span>
      )}
    </span>
  );
}
