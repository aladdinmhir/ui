import type { ReactNode } from "react";
import { cn } from "cn";

export interface TimelineProps {
  /** Names the list for screen readers, such as "Where your parcel is". */
  "aria-label"?: string;
  /** `TimelineItem`s, in the order they should be read. */
  children: ReactNode;
  className?: string;
}

/** What happened, one after the other. */
export function Timeline({ className, ...props }: TimelineProps) {
  return <ol className={cn("flex w-full flex-col text-sm text-foreground", className)} {...props} />;
}

/** How the marker looks, and the line below it. A dashed line is still to come. */
const states = {
  done: {
    marker:
      "border-primary bg-primary text-primary-foreground forced-color-adjust-none forced-colors:border-[Highlight] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]",
    line: "border-solid",
  },
  current: { marker: "border-primary text-foreground", line: "border-dashed" },
  upcoming: { marker: "border-input/70 text-muted-foreground", line: "border-dashed" },
};

export interface TimelineItemProps {
  title: ReactNode;
  /** When it was, the way people say it, like "Yesterday, 14:20". */
  time?: ReactNode;
  /** The same time for computers, like "2026-12-24T14:20". */
  dateTime?: string;
  /** A small picture in the marker. Without it, the marker is a dot. */
  icon?: ReactNode;
  /** `current` is going on right now, `upcoming` is still to come. */
  state?: keyof typeof states;
  /** More about it, as text or anything else. */
  children?: ReactNode;
  className?: string;
}

/** One thing that happened. */
export function TimelineItem({
  title,
  time,
  dateTime,
  icon,
  state = "done",
  children,
  className,
}: TimelineItemProps) {
  const { marker, line } = states[state];

  return (
    <li
      aria-current={state === "current" || undefined}
      className={cn("group/item relative flex gap-3.5 pb-7 last:pb-0", className)}
    >
      <span
        aria-hidden
        className={cn(
          "absolute start-[0.8125rem] border-s-2 border-border group-last/item:hidden",
          icon != null ? "top-8.5 bottom-1.5" : "top-6.5 -bottom-0.5",
          line,
        )}
      />
      <span aria-hidden className="grid size-7 shrink-0 place-items-center">
        <span
          className={cn(
            "grid place-items-center rounded-full border-[1.5px] [&_svg]:size-3.5",
            icon != null ? "size-7" : "size-3",
            marker,
          )}
        >
          {icon}
        </span>
      </span>
      <div className="min-w-0 flex-1 pt-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
          <p className={cn("font-semibold", state === "upcoming" && "text-muted-foreground")}>{title}</p>
          {time != null && (
            <time dateTime={dateTime} className="text-xs text-muted-foreground tabular-nums">
              {time}
            </time>
          )}
        </div>
        {children != null && <div className="mt-1 text-pretty text-muted-foreground">{children}</div>}
      </div>
    </li>
  );
}
