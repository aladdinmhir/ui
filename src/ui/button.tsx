import { useId, type ComponentProps } from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cn } from "cn";

const variants = {
  default: "bg-primary text-primary-foreground hover:bg-primary/85",
  secondary:
    "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklab,var(--secondary),var(--foreground)_6%)]",
  outline: "border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground",
  ghost: "text-foreground hover:bg-accent hover:text-accent-foreground",
  destructive:
    "bg-destructive text-white hover:bg-destructive/90 dark:bg-destructive/15 dark:text-destructive dark:hover:bg-destructive/25",
};

const sizes = {
  sm: "h-8 gap-1.5 rounded-md px-3 text-[0.8125rem]",
  default: "h-10 gap-2 rounded-lg px-4 text-sm",
  lg: "h-12 gap-2 rounded-xl px-6 text-base",
  icon: "size-10 rounded-lg",
};

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

/**
 * The button's look as a class name. Use it on a link that should look like a
 * button: `<a href="/pricing" className={buttonClassName()}>Pricing</a>`.
 * This file has no "use client", so server components can call it too.
 */
export function buttonClassName({
  variant = "default",
  size = "default",
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(
    "relative inline-flex shrink-0 cursor-pointer items-center justify-center border border-transparent font-semibold whitespace-nowrap select-none",
    "transition-[background-color,color,box-shadow,scale] duration-150 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
    "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:active:scale-100",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    variants[variant],
    sizes[size],
    className,
  );
}

type BaseProps = Omit<ComponentProps<typeof ButtonPrimitive>, "className" | "aria-label"> & {
  /** `default` for the main action, one per view. Use `destructive` for deleting. */
  variant?: ButtonVariant;
  /** Shows a spinner and blocks clicks while keeping keyboard focus. */
  loading?: boolean;
  className?: string;
};

export type ButtonProps = BaseProps &
  (
    | { size?: Exclude<ButtonSize, "icon">; "aria-label"?: string }
    /** An icon says nothing to a screen reader, so icon buttons need a name. */
    | { size: "icon"; "aria-label": string }
  );

/** Runs an action. To go to another page, use a link with `buttonClassName()`. */
export function Button({
  variant,
  size,
  loading = false,
  disabled = false,
  focusableWhenDisabled,
  className,
  children,
  "aria-label": ariaLabel,
  ...props
}: ButtonProps) {
  const labelId = useId();

  return (
    <ButtonPrimitive
      disabled={disabled || loading}
      focusableWhenDisabled={loading || focusableWhenDisabled}
      aria-busy={loading || undefined}
      aria-label={ariaLabel}
      // Keeps the name announced while the spinner covers the text.
      aria-labelledby={loading && !ariaLabel ? labelId : undefined}
      className={buttonClassName({ variant, size, className })}
      {...props}
    >
      <span
        id={labelId}
        className={cn("inline-flex items-center justify-center gap-[inherit]", loading && "opacity-0")}
      >
        {children}
      </span>
      {loading && (
        <span aria-hidden className="absolute inset-0 grid place-items-center">
          <svg viewBox="0 0 16 16" fill="none" className="animate-spin motion-reduce:animate-none">
            <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
            <path d="M14.5 8A6.5 6.5 0 0 0 8 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
      )}
    </ButtonPrimitive>
  );
}
