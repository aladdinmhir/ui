import type { ReactNode } from "react";
import { cn } from "cn";

export interface SkeletonProps {
  /** `false` shows what's inside. Without anything inside, leave it out. */
  loading?: boolean;
  /** What is on its way. Until it's there, nobody sees it, but it gives the gray block its size. */
  children?: ReactNode;
  className?: string;
}

/** A gray block that keeps the place of something that is still on its way. */
export function Skeleton({ loading = true, children, className }: SkeletonProps) {
  if (!loading) return children;

  return (
    <div
      aria-hidden
      className={cn(
        "animate-pulse rounded-md bg-foreground/10 forced-colors:border motion-reduce:animate-none",
        children != null && "w-fit *:invisible",
        className,
      )}
    >
      {children}
    </div>
  );
}

export interface SkeletonTextProps {
  lines?: number;
  className?: string;
}

/** Gray lines that keep the place of text. The last one is shorter, like in real text. */
export function SkeletonText({ lines = 3, className }: SkeletonTextProps) {
  return (
    <div aria-hidden className={cn("flex w-full flex-col gap-2.5 py-1", className)}>
      {Array.from({ length: lines }, (_, line) => (
        <Skeleton key={line} className={cn("h-3 rounded-full", lines > 1 && line === lines - 1 && "w-3/5")} />
      ))}
    </div>
  );
}

export interface SkeletonAreaProps {
  loading: boolean;
  /** What screen readers say, because they can't see the gray blocks. */
  label?: string;
  children: ReactNode;
  className?: string;
}

/** Goes around everything that loads together, so screen readers hear about it once. */
export function SkeletonArea({ loading, label = "Loading…", children, className }: SkeletonAreaProps) {
  return (
    <div aria-busy={loading} className={className}>
      <span role="status" className="sr-only">
        {loading && label}
      </span>
      {children}
    </div>
  );
}
