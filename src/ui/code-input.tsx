"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { OTPField as OTPFieldPrimitive } from "@base-ui/react/otp-field";
import { Field, labelClassName, type AccessibleName, type FieldProps } from "@/components/ui/field-parts";

export type CodeInputProps = Omit<
  OTPFieldPrimitive.Root.Props,
  "children" | "className" | "render" | "style" | "aria-label" | "length" | "onValueComplete"
> &
  FieldProps &
  AccessibleName & {
    /** How many characters the code has. */
    length?: number;
    /** Runs as soon as every box is filled, by typing or by pasting. */
    onComplete?: (code: string) => void;
    /** The names of the boxes after the first one, for screen readers. */
    boxLabel?: (position: number, length: number) => string;
  };

/** For the code from an email, a text message or an app. Pasting it fills every box. */
export function CodeInput({
  length = 6,
  onComplete,
  boxLabel = (position, all) => `Character ${position} of ${all}`,
  label,
  "aria-label": ariaLabel,
  description,
  error,
  name,
  disabled,
  className,
  ...props
}: CodeInputProps) {
  const boxes = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const wrong = Boolean(error);

  // Shakes its head when the code was wrong.
  useEffect(() => {
    if (!wrong || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    boxes.current?.animate(
      { translate: ["0", "-0.375rem", "0.3125rem", "-0.1875rem", "0.125rem", "0"] },
      { duration: 380, easing: "ease-out" },
    );
  }, [wrong]);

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
      {/* Codes are read from left to right in every language. */}
      <DirectionProvider direction="ltr">
        <OTPFieldPrimitive.Root
          dir="ltr"
          ref={boxes}
          length={length}
          onValueComplete={(code) => onComplete?.(code)}
          style={{ "--length": length } as CSSProperties}
          className="group/code relative grid w-fit max-w-full grid-cols-[repeat(var(--length),minmax(0,3rem))] gap-2"
          {...props}
        >
          {Array.from({ length }, (_, index) => (
            <OTPFieldPrimitive.Input
              key={index}
              aria-label={index === 0 ? ariaLabel : boxLabel(index + 1, length)}
              onFocus={() => setActive(index)}
              className="h-13 w-full min-w-0 rounded-lg border border-input bg-background text-center text-xl font-bold text-foreground tabular-nums caret-ring outline-none transition-colors duration-150 data-disabled:cursor-not-allowed data-disabled:opacity-50 data-filled:border-foreground data-invalid:border-destructive motion-reduce:transition-none"
            />
          ))}
          {/* One frame for all of them. It slides along with every character. */}
          <span
            aria-hidden
            style={{ translate: `calc(${active} * (100% + 0.5rem))` }}
            className="pointer-events-none absolute inset-y-0 left-0 w-[calc((100%-(var(--length)-1)*0.5rem)/var(--length))] rounded-lg border-2 border-ring opacity-0 ring-3 ring-ring/25 transition-[translate,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-focus-within/code:opacity-100 group-data-invalid/code:border-destructive group-data-invalid/code:ring-destructive/25 motion-reduce:transition-none"
          />
        </OTPFieldPrimitive.Root>
      </DirectionProvider>
    </Field>
  );
}
