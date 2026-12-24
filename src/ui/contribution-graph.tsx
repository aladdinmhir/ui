"use client";

import {
  Fragment,
  memo,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "cn";
import {
  ChartBubble,
  ChartTotal,
  colorOf,
  useTapElsewhere,
  type ChartColor,
} from "@/components/ui/chart-parts";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/** From a day with nothing to the busiest ones. The size says how much, so nobody has to tell shades apart. */
const marks = [
  "scale-25 bg-foreground/25",
  "scale-46 bg-(--graph)",
  "scale-64 bg-(--graph)",
  "scale-82 bg-(--graph)",
  "scale-100 bg-(--graph)",
];

const english = {
  /** The tab for the past twelve months. */
  pastYear: "Past year",
  /** After the total, like "443 contributions in the past year". */
  inPastYear: "in the past year",
  inYear: "in {year}",
  /** For a day without any. {unit} is what you count. */
  none: "No {unit}",
  less: "Less",
  more: "More",
  /** Names the tabs for screen readers. */
  period: "Period",
};

export interface ContributionDay {
  /** Like "2026-12-24". */
  date: string;
  count: number;
}

export interface ContributionGraphProps {
  /**
   * How much happened on each day, in any order. Days that aren't in it count as zero. Earlier
   * years get a tab each. Leave it undefined while it's still loading.
   */
  data: readonly ContributionDay[] | undefined;
  /** What you count: the word for one, and the word for several. */
  unit?: readonly [one: string, several: string];
  /** One of ours, or any CSS color, like "var(--chart-1)". */
  color?: ChartColor;
  /**
   * The last day, like "2026-12-24". Without it, that's today, which only the visitor's browser
   * knows. With it, the server can draw the whole graph.
   */
  to?: string;
  /** The count that gets the biggest mark. Set it to compare graphs. Without it, that's a very busy day in `data`. */
  max?: number;
  /** How to write dates and numbers, like "en-GB" or "fr". */
  locale?: string;
  /** 0 is Sunday, 1 is Monday. */
  weekStartsOn?: number;
  /** The words around the days, for other languages. */
  labels?: Partial<typeof english>;
  /** Sits below the days, like a link that says what counts. */
  children?: ReactNode;
  className?: string;
}

/** A year of days, where the busier ones are bigger. */
export function ContributionGraph({
  data,
  unit = ["contribution", "contributions"],
  color = "blue",
  to,
  max,
  locale = "en",
  weekStartsOn = 1,
  labels,
  children,
  className,
}: ContributionGraphProps) {
  const titleId = useId();
  const today = useToday();
  const [picked, setPicked] = useState("");
  const words = { ...english, ...labels };
  const { counts, starts } = useMemo(() => read(data ?? [], max), [data, max]);

  const last = to ? dayOf(to) : today;
  const isReady = data !== undefined && last !== undefined;
  // Until then, all the days are dots without a name, so any year will do.
  const periods = useMemo(() => periodsOf(counts, last ?? 0), [counts, last]);
  const period = periods.find(({ id }) => id === picked) ?? periods[0];

  const number = new Intl.NumberFormat(locale);
  let total = 0;
  for (const [day, count] of counts) if (day >= period.from && day <= period.to) total += count;
  const when = period.year ? words.inYear.replace("{year}", period.year) : words.inPastYear;

  const days = (
    <Days
      labelledBy={titleId}
      period={period}
      countOn={isReady ? (day) => counts.get(day) ?? 0 : undefined}
      levelOf={(count) => (count > 0 ? starts.filter((start) => count >= start).length : 0)}
      amountOf={(count) =>
        count
          ? `${number.format(count)} ${unit[count === 1 ? 0 : 1]}`
          : words.none.replace("{unit}", unit[1])
      }
      locale={locale}
      weekStartsOn={weekStartsOn}
    />
  );

  return (
    <Tabs
      value={period.id}
      onValueChange={setPicked}
      aria-busy={!isReady}
      style={{ "--graph": colorOf(color) } as CSSProperties}
      className={cn("@container w-5xl max-w-full gap-0 text-foreground", className)}
    >
      {/* The tabs get the room next to the number, so nothing moves when they come in. */}
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4">
        <ChartTotal
          id={titleId}
          value={isReady ? number.format(total) : undefined}
          className="contents"
        >
          {/* In one piece, because screen readers lose the space between two. */}
          <span className="col-span-2">{`${unit[total === 1 ? 0 : 1]} ${when}`}</span>
        </ChartTotal>
        {periods.length > 1 && (
          <TabsList
            aria-label={words.period}
            className="col-start-2 row-start-1 self-start justify-self-end transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
          >
            {periods.map(({ id, year }) => (
              <TabsTrigger key={id} value={id}>
                {year ?? words.pastYear}
              </TabsTrigger>
            ))}
          </TabsList>
        )}
      </div>

      {/* The keyboard goes to a day right away, so the view around them isn't a stop. */}
      {periods.length > 1 ? (
        <TabsContent value={period.id} tabIndex={-1}>
          {days}
        </TabsContent>
      ) : (
        days
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm text-muted-foreground">
        {children}
        <div className="ml-auto flex items-center gap-2">
          {words.less}
          <span aria-hidden className="flex">
            {marks.map((mark) => (
              <span key={mark} className="grid size-4 p-px">
                <span className={cn("rounded-[32%] forced-colors:bg-[CanvasText]", mark)} />
              </span>
            ))}
          </span>
          {words.more}
        </div>
      </div>
    </Tabs>
  );
}

interface Period {
  id: string;
  /** Missing for the past year. */
  year?: string;
  from: number;
  to: number;
}

interface WeeksProps {
  period: Period;
  /** Missing while there's nothing to show yet. */
  countOn: ((day: number) => number) | undefined;
  levelOf: (count: number) => number;
  /** Puts a count into words, like "5 contributions". */
  amountOf: (count: number) => string;
  locale: string;
  weekStartsOn: number;
}

/** The day that has the ring and the bubble, and where it is. */
interface Spot {
  day: number;
  /** Only the ring, after someone closed the bubble. */
  isQuiet?: boolean;
  x: number;
  y: number;
  size: number;
  /** How far to the right, from 0 to 1. */
  share: number;
}

/** The days, with a bubble for the one under the mouse, a finger or the keyboard. */
function Days({ labelledBy, ...weeks }: WeeksProps & { labelledBy: string }) {
  const { period, countOn, amountOf, locale } = weeks;
  const grid = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<Spot>();
  const [focused, setFocused] = useState(period.to);
  // In another year, the keyboard starts at the last day again.
  const current = focused >= period.from && focused <= period.to ? focused : period.to;

  useTapElsewhere(grid, setSpot);

  function show(cell: HTMLElement | null) {
    if (!cell || !grid.current) return setSpot(undefined);
    const graph = grid.current.getBoundingClientRect();
    const { x, y, width } = cell.getBoundingClientRect();
    setSpot({
      day: Number(cell.dataset.day),
      x: x - graph.x,
      y: y - graph.y,
      size: width,
      share: (x + width / 2 - graph.x) / graph.width,
    });
  }

  const dateOf = writer(locale, { weekday: "short", day: "numeric", month: "short", year: "numeric" });

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Escape") setSpot(spot && { ...spot, isQuiet: true });
    const moves: Record<string, number> = {
      ArrowUp: current - 1,
      ArrowDown: current + 1,
      ArrowLeft: current - 7,
      ArrowRight: current + 7,
      PageUp: current - 28,
      PageDown: current + 28,
      Home: period.from,
      End: period.to,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const day = Math.min(Math.max(moves[event.key], period.from), period.to);
    event.currentTarget.querySelector<HTMLElement>(`[data-day="${day}"]`)?.focus();
  }

  return (
    <div
      ref={grid}
      role="grid"
      aria-labelledby={labelledBy}
      onKeyDown={onKeyDown}
      onFocus={(event) => {
        setFocused(Number(event.target.dataset.day));
        show(event.target);
      }}
      onBlur={() => show(null)}
      onPointerOver={(event) => show((event.target as Element).closest<HTMLElement>("[data-day]"))}
      // The day that the keyboard is on gets the ring back.
      onPointerLeave={(event) =>
        event.pointerType !== "touch" && show(event.currentTarget.querySelector(":focus-visible"))
      }
      // A finger that slides over the days would otherwise stay with the first one.
      onPointerDown={({ target, pointerId }) => {
        const day = target as Element;
        if (day.hasPointerCapture(pointerId)) day.releasePointerCapture(pointerId);
      }}
      // The finger turned out to scroll the page.
      onPointerCancel={() => show(null)}
      className="relative mt-4 grid touch-pan-y grid-cols-[1.25rem_minmax(0,1fr)] gap-y-1 select-none @xl:flex"
    >
      <Weeks {...weeks} current={current} />
      {spot && countOn && (
        <div
          aria-hidden
          style={{ width: spot.size, height: spot.size, translate: `${spot.x}px ${spot.y}px` }}
          className="pointer-events-none absolute top-0 left-0 z-10 rounded-[32%] outline-2 outline-foreground transition-[translate] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        >
          {!spot.isQuiet && (
            <ChartBubble value={amountOf(countOn(spot.day))} share={spot.share}>
              {dateOf(spot.day)}
            </ChartBubble>
          )}
        </div>
      )}
    </div>
  );
}

const week = [0, 1, 2, 3, 4, 5, 6];

/** Each week is a column. On its own, so that moving the bubble doesn't draw hundreds of days again. */
const Weeks = memo(function Weeks({
  period: { from, to },
  countOn,
  levelOf,
  amountOf,
  locale,
  weekStartsOn,
  current,
}: WeeksProps & {
  /** The day that the Tab key goes to. */
  current: number;
}) {
  const nameOf = writer(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const monthOf = writer(locale, { month: "short" });
  const weekday = { short: writer(locale, { weekday: "short" }), letter: writer(locale, { weekday: "narrow" }) };

  const start = from - ((weekdayOf(from) - weekStartsOn + 7) % 7);
  const weeks = Array.from({ length: Math.ceil((to - start + 1) / 7) }, (_, i) => start + i * 7);
  // A narrow graph shows the year in two rows, so the days stay big enough.
  const half = Math.ceil(weeks.length / 2);

  const months = weeks.map((week) => monthOf(Math.max(week, from)));
  const isNewMonth = (i: number) => i < months.length && months[i] !== months[i - 1];
  // A name is about two weeks wide.
  const hasRoom = (i: number) => i < months.length - 1 && !isNewMonth(i + 1) && !isNewMonth(i + 2);

  return [0, half].map((first) => (
    <Fragment key={first}>
      <div
        aria-hidden
        className={cn(
          "mt-5 grid grid-rows-7 items-center text-xs leading-none text-muted-foreground @xl:w-8",
          first > 0 && "@xl:hidden",
        )}
      >
        {/* Day 3 was a Sunday. Every second name is enough. */}
        {week.map((row) => {
          const day = (row + weekStartsOn) % 7;
          return (
            <span key={row}>
              {day % 2 === 1 && (
                <>
                  <span className="@max-xl:hidden">{weekday.short(day + 3)}</span>
                  <span className="@xl:hidden">{weekday.letter(day + 3)}</span>
                </>
              )}
            </span>
          );
        })}
      </div>
      <div
        role="rowgroup"
        style={{ flex: Math.min(half, weeks.length - first) }}
        className="mt-5 flex min-w-0"
      >
        {Array.from({ length: half }, (_, place) => {
          const i = first + place;
          // With an odd number of weeks, the second row ends one earlier.
          if (i >= weeks.length) return <div key={i} className="flex-1 @xl:hidden" />;
          return (
            <div
              key={i}
              role="row"
              style={{ "--week": i } as CSSProperties}
              className="relative min-w-0 flex-1"
            >
              {countOn && (isNewMonth(i) || i === half) && hasRoom(i) && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute bottom-full mb-1.5 text-xs leading-none text-muted-foreground",
                    // The second row starts with a name too, even in the middle of a month.
                    !isNewMonth(i) && "@xl:hidden",
                    i === half - 1 && "@max-xl:hidden",
                  )}
                >
                  {months[i]}
                </span>
              )}
              {week.map((row) => {
                const day = weeks[i] + row;
                const isInside = day >= from && day <= to;
                const count = isInside && countOn ? countOn(day) : 0;
                return (
                  <div
                    key={row}
                    {...(isInside &&
                      countOn && {
                        role: "gridcell",
                        tabIndex: day === current ? 0 : -1,
                        "aria-label": `${amountOf(count)}, ${nameOf(day)}`,
                        "data-day": day,
                      })}
                    className="grid aspect-square p-[7%] outline-none"
                  >
                    <span
                      className={cn(
                        "pointer-events-none rounded-[32%] forced-colors:bg-[CanvasText]",
                        "transition-[scale,background-color] delay-[calc(var(--week)*8ms)] duration-500 ease-[cubic-bezier(0.3,1.4,0.5,1)] motion-reduce:transition-none starting:scale-25 starting:bg-foreground/25",
                        isInside ? marks[levelOf(count)] : "scale-0",
                      )}
                    />
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </Fragment>
  ));
});

// Days are whole numbers here: day 0 is 1 January 1970, and each next one is 1 more. That way, a
// week is always 7, also when the clocks change.
const dayLength = 24 * 60 * 60 * 1000;

const dayOf = (date: string) => Date.parse(date.slice(0, 10)) / dayLength;

const weekdayOf = (day: number) => new Date(day * dayLength).getUTCDay();

/** Writes days in the language of the visitor. */
function writer(locale: string, options: Intl.DateTimeFormatOptions) {
  const { format } = new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" });
  return (day: number) => format(day * dayLength);
}

/** Adds up each day, and works out from which count a mark gets bigger. */
function read(data: readonly ContributionDay[], max?: number) {
  const counts = new Map<number, number>();
  for (const { date, count } of data) {
    const day = dayOf(date);
    counts.set(day, (counts.get(day) ?? 0) + count);
  }
  const active = [...counts.values()].filter((count) => count > 0).sort((a, b) => a - b);
  // A few record days shouldn't make all the others look small.
  const busy = max ?? active[Math.floor(active.length * 0.95)] ?? 0;
  return { counts, starts: [0, 0.15, 0.4, 0.7].map((share) => share * busy) };
}

/** The past year, and then each year before it that has something in it. */
function periodsOf(counts: ReadonlyMap<number, number>, last: number): Period[] {
  const from = last - 364;
  const years = new Set<number>();
  for (const [day, count] of counts) {
    if (count > 0 && day < from) years.add(new Date(day * dayLength).getUTCFullYear());
  }
  return [
    { id: "past", from, to: last },
    ...[...years]
      .sort((a, b) => b - a)
      .map((year) => ({
        id: `${year}`,
        year: `${year}`,
        from: Date.UTC(year, 0, 1) / dayLength,
        to: Math.min(Date.UTC(year, 11, 31) / dayLength, last),
      })),
  ];
}

/** The visitor's today. The server can't know it, so there it's nothing. */
function useToday() {
  return useSyncExternalStore(
    onReturn,
    () => {
      const now = new Date();
      return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / dayLength;
    },
    () => undefined,
  );
}

/** Someone who comes back to an open page the next morning gets the new day. */
function onReturn(update: () => void) {
  document.addEventListener("visibilitychange", update);
  return () => document.removeEventListener("visibilitychange", update);
}
