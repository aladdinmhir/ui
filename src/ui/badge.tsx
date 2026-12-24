import type { ComponentProps } from "react";
import { cn } from "cn";

const variants = {
  default: "bg-primary text-primary-foreground",
  secondary: "bg-secondary text-secondary-foreground",
  outline: "border-border text-foreground",
};

/** The same in light and dark. The text on them is always black, which reads best on all of them. */
const colors = {
  green: "bg-[#1fc77e]",
  yellow: "bg-[#ffcf3f]",
  orange: "bg-[#ff9533]",
  red: "bg-[#ff5d5d]",
  pink: "bg-[#ff7ac8]",
  purple: "bg-[#a578ff]",
  blue: "bg-[#3d7bff]",
};

export type BadgeVariant = keyof typeof variants;
export type BadgeColor = keyof typeof colors;

export type BadgeProps = Omit<ComponentProps<"span">, "color"> & {
  variant?: BadgeVariant;
  /** Fills the badge. With `secondary` or `outline` it only colors a dot in front of the text. */
  color?: BadgeColor;
  /** Makes the dot beat, for something that is going on right now. */
  pulse?: boolean;
};

/** One or two words about the thing next to it, like "Paid", "New" or a number. */
export function Badge({ variant = "default", color, pulse = false, className, children, ...props }: BadgeProps) {
  const filled = variant === "default" && color;
  const dot = cn(color && !filled ? colors[color] : "bg-current", "forced-colors:bg-[CanvasText]");

  return (
    <span
      className={cn(
        "inline-flex h-6 min-w-6 shrink-0 items-center justify-center gap-1.5 rounded-full border border-transparent px-2.25 text-xs font-semibold whitespace-nowrap tabular-nums",
        "[&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        filled ? [colors[color], "text-black"] : variants[variant],
        className,
      )}
      {...props}
    >
      {(pulse || (color && !filled)) && (
        <span aria-hidden className="relative -ml-0.5 size-2 shrink-0">
          {pulse && (
            <span className={cn("absolute inset-0 animate-ping rounded-full motion-reduce:hidden", dot)} />
          )}
          <span className={cn("absolute inset-0 rounded-full", dot)} />
        </span>
      )}
      {children}
    </span>
  );
}
