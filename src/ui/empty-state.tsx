import type { ReactNode } from "react";
import { cn } from "cn";

export interface EmptyStateProps {
  /** A small picture of what is missing. */
  icon?: ReactNode;
  /** What is missing, like "No invoices yet". */
  title: ReactNode;
  /** Why it's empty, or what will be here later. */
  description?: ReactNode;
  /** Buttons for what people can do now. */
  children?: ReactNode;
  /** The level of the title, so that it fits the headings around it. */
  titleAs?: "h2" | "h3" | "h4";
  className?: string;
}

/** Fills a place where nothing is yet, and says what to do about it. */
export function EmptyState({
  icon,
  title,
  description,
  children,
  titleAs: Title = "h3",
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex w-full flex-col items-center rounded-xl border border-dashed border-input/70 px-6 py-12 text-center text-sm text-foreground",
        className,
      )}
    >
      {icon != null && (
        <div aria-hidden className="relative mb-5">
          {/* Two empty ones behind it. This is where more of them will be. */}
          <span className="absolute inset-0 -translate-x-6 scale-85 -rotate-8 rounded-xl border border-border bg-muted" />
          <span className="absolute inset-0 translate-x-6 scale-85 rotate-8 rounded-xl border border-border bg-muted" />
          <span className="relative grid size-13 place-items-center rounded-xl border border-border bg-card text-card-foreground shadow-sm [&_svg]:size-5.5">
            {icon}
          </span>
        </div>
      )}
      <Title className="text-base font-bold tracking-tight text-balance">{title}</Title>
      {description != null && (
        <p className="mt-1.5 max-w-xs text-pretty text-muted-foreground">{description}</p>
      )}
      {children != null && <div className="mt-6 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}
