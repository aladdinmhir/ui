"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { cn } from "cn";
import {
  controlClassName,
  Field,
  labelClassName,
  type AccessibleName,
  type FieldProps,
} from "@/components/ui/field-parts";

/** Both days belong to it. */
export interface DateRange {
  from: Date;
  to: Date;
}

/** The words inside. Translate them with the rest of your app. */
const words = {
  previous: "Earlier",
  next: "Later",
  zoomOut: "pick a month or a year",
  firstDay: "Pick the first day.",
  lastDay: "Now the last day.",
  clear: "Clear",
};

type SharedProps = FieldProps &
  AccessibleName & {
    /** The first day people can pick. */
    min?: Date;
    /** The last day people can pick. */
    max?: Date;
    /** Days nobody can pick, like Sundays: `(day) => day.getDay() === 0`. */
    isDayOff?: (day: Date) => boolean;
    placeholder?: string;
    /** The language of the months and days, like "de" or "en-GB". */
    locale?: string;
    /** 0 is Sunday, 1 is Monday. */
    weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    /** The name the day is sent with, as 2026-12-24. A range is sent as 2026-12-24/2026-12-28. */
    name?: string;
    required?: boolean;
    disabled?: boolean;
    labels?: Partial<typeof words>;
  };

export type DatePickerProps = SharedProps & {
  defaultValue?: Date | null;
  /** The picked day, when you control it with `onValueChange`. */
  value?: Date | null;
  onValueChange?: (day: Date | null) => void;
};

/** Picks a day from a month that opens. */
export function DatePicker({ defaultValue = null, value, onValueChange, ...props }: DatePickerProps) {
  const [ownValue, setOwnValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const day = value === undefined ? ownValue : value;

  function pick(next: Date | null) {
    setOwnValue(next);
    onValueChange?.(next);
    setOpen(false);
  }

  return (
    <Box
      {...props}
      open={open}
      onOpenChange={setOpen}
      days={day ? [day] : []}
      onClear={day && !props.required ? () => pick(null) : undefined}
    >
      <Calendar {...props} from={day} to={day} onPick={pick} />
    </Box>
  );
}

export type DateRangePickerProps = SharedProps & {
  defaultValue?: DateRange | null;
  /** The picked days, when you control them with `onValueChange`. */
  value?: DateRange | null;
  /** Runs when both days are picked. */
  onValueChange?: (range: DateRange | null) => void;
};

/** Picks a first and a last day. */
export function DateRangePicker({
  defaultValue = null,
  value,
  onValueChange,
  placeholder = "Pick two days",
  ...props
}: DateRangePickerProps) {
  const [ownValue, setOwnValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState<Date | null>(null);
  const range = value === undefined ? ownValue : value;
  const labels = { ...words, ...props.labels };

  function change(next: DateRange | null) {
    setOwnValue(next);
    onValueChange?.(next);
    setOpen(false);
  }

  function pick(day: Date) {
    if (!start) return setStart(day);
    setStart(null);
    change(start < day ? { from: start, to: day } : { from: day, to: start });
  }

  return (
    <Box
      {...props}
      placeholder={placeholder}
      open={open}
      onOpenChange={(open) => {
        setOpen(open);
        setStart(null);
      }}
      days={range ? [range.from, range.to] : []}
      hint={start ? labels.lastDay : labels.firstDay}
      onClear={range && !props.required ? () => change(null) : undefined}
    >
      <Calendar {...props} from={range?.from} to={range?.to} start={start} onPick={pick} />
    </Box>
  );
}

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** One month after January 31 is the last day of February, not some day in March. */
function addMonths(date: Date, months: number) {
  const lastDay = new Date(date.getFullYear(), date.getMonth() + months + 1, 0).getDate();
  return new Date(date.getFullYear(), date.getMonth() + months, Math.min(date.getDate(), lastDay));
}

const toText = (date: Date) =>
  [
    String(date.getFullYear()).padStart(4, "0"),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

interface BoxProps extends Omit<SharedProps, "label" | "aria-label"> {
  label?: ReactNode;
  "aria-label"?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  days: Date[];
  /** Says what to do next, at the bottom. */
  hint?: string;
  onClear?: () => void;
  children: ReactNode;
}

/** The box with the picked day in it, and what opens from it. */
function Box({
  label,
  "aria-label": ariaLabel,
  description,
  error,
  placeholder = "Pick a date",
  locale = "en",
  name,
  required,
  disabled,
  labels,
  className,
  open,
  onOpenChange,
  days,
  hint,
  onClear,
  children,
}: BoxProps) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const format = new Intl.DateTimeFormat(locale, { calendar: "gregory", day: "numeric", month: "short", year: "numeric" });

  return (
    <Field
      name={name}
      disabled={disabled}
      description={description}
      error={error}
      messagesId={id}
      className={cn("group/date relative", className)}
    >
      {label != null && (
        <FieldPrimitive.Label id={`${id}-label`} className={labelClassName}>
          {label}
        </FieldPrimitive.Label>
      )}
      <PopoverPrimitive.Root open={open} onOpenChange={onOpenChange}>
        <PopoverPrimitive.Trigger
          ref={trigger}
          disabled={disabled}
          aria-label={ariaLabel && `${ariaLabel}, ${days.map(format.format).join(" – ") || placeholder}`}
          aria-labelledby={label != null ? `${id}-label ${id}-value` : undefined}
          aria-describedby={`${id}-description ${id}-error`}
          className={cn(
            controlClassName,
            "flex cursor-pointer items-center justify-between gap-2 pr-2.5 pl-3 text-left select-none group-data-invalid/date:border-destructive data-popup-open:border-ring data-popup-open:ring-3 data-popup-open:ring-ring/25",
          )}
        >
          <span id={`${id}-value`} className={cn("truncate", !days.length && "text-muted-foreground")}>
            {days.map((day) => format.format(day)).join(" – ") || placeholder}
          </span>
          <DayIcon day={days[0]} />
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Positioner align="start" sideOffset={6} collisionPadding={8} className="z-50 outline-none">
            <PopoverPrimitive.Popup
              ref={popup}
              // Screen readers pick the right voice for the names of the months and days.
              lang={locale}
              aria-label={ariaLabel}
              aria-labelledby={label != null ? `${id}-label` : undefined}
              initialFocus={() => popup.current?.querySelector<HTMLElement>("[data-cursor]") ?? true}
              className="w-80 max-w-(--available-width) origin-(--transform-origin) rounded-xl border border-border bg-popover p-3 text-sm text-popover-foreground shadow-lg outline-none transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none"
            >
              {children}
              {(hint || onClear) && (
                <div className="mt-2 flex min-h-8 items-center justify-between gap-2 pl-2">
                  <p role="status" className="text-muted-foreground">
                    {hint}
                  </p>
                  {onClear && (
                    <button type="button" onClick={onClear} className={cn(smallButtonClassName, "px-2.5")}>
                      {labels?.clear ?? words.clear}
                    </button>
                  )}
                </div>
              )}
            </PopoverPrimitive.Popup>
          </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
      {/* What a form sends and checks. Pressing the label ends up here, so it passes the focus on. */}
      <FieldPrimitive.Control
        value={days.map(toText).join("/")}
        required={required}
        tabIndex={-1}
        aria-hidden
        onFocus={() => trigger.current?.focus()}
        className="pointer-events-none absolute bottom-0 left-0 size-px opacity-0"
      />
    </Field>
  );
}

const smallButtonClassName =
  "inline-flex h-8 cursor-pointer items-center justify-center rounded-lg font-semibold transition-colors focus-visible:outline-hidden hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring aria-disabled:cursor-not-allowed aria-disabled:opacity-35 motion-reduce:transition-none";

/** Three ways to look at time. Pressing the title goes from days to months to years. */
const views = {
  days: { columns: 7, cells: 42, parts: 3, step: addDays, pageMonths: 1 },
  months: { columns: 3, cells: 12, parts: 2, step: addMonths, pageMonths: 12 },
  years: {
    columns: 3,
    cells: 12,
    parts: 1,
    step: (date: Date, years: number) => addMonths(date, years * 12),
    pageMonths: 144,
  },
};

interface CalendarProps extends Pick<SharedProps, "min" | "max" | "isDayOff" | "locale" | "weekStartsOn" | "labels"> {
  from?: Date | null;
  to?: Date | null;
  /** The first day of a new range, while the last one is still missing. */
  start?: Date | null;
  onPick: (day: Date) => void;
}

function Calendar({
  min,
  max,
  isDayOff,
  locale = "en",
  weekStartsOn = 1,
  labels,
  from,
  to,
  start,
  onPick,
}: CalendarProps) {
  const grid = useRef<HTMLDivElement>(null);
  const [first, last] = [min && startOfDay(min), max && startOfDay(max)];
  const clamp = (day: Date) => (first && day < first ? first : last && day > last ? last : day);

  const today = startOfDay(new Date());
  const [view, setView] = useState<keyof typeof views>("days");
  // The day the keyboard is on. What is in view follows from it.
  const [cursor, setCursor] = useState(() => clamp(startOfDay(from ?? today)));
  // Where the mouse or the keyboard is, so a new range can stretch to it.
  const [reach, setReach] = useState<Date | null>(null);
  const { columns, cells, parts, step, pageMonths } = views[view];
  const year = cursor.getFullYear();
  const text = { ...words, ...labels };

  useEffect(() => {
    if (!grid.current?.contains(document.activeElement)) return;
    grid.current.querySelector<HTMLElement>("[data-cursor]")?.focus();
  }, [cursor, view]);

  /** The first day of what the title says, like "December 2026" or "2026". */
  const page = {
    days: new Date(year, cursor.getMonth(), 1),
    months: new Date(year, 0, 1),
    years: new Date(year - (year % 12), 0, 1),
  }[view];
  const firstCell = view === "days" ? addDays(page, -((page.getDay() - weekStartsOn + 7) % 7)) : page;
  const dates = Array.from({ length: cells }, (_, index) => step(firstCell, index));

  /** Compares days, months or years, whatever is in view. */
  const unit = (date: Date) =>
    [date.getFullYear(), date.getMonth(), date.getDate()].slice(0, parts).reduce((sum, part) => sum * 100 + part);
  const isOff = (date: Date) => {
    const end = addDays(step(date, 1), -1);
    return Boolean((first && end < first) || (last && date > last) || (view === "days" && isDayOff?.(date)));
  };

  const ends = start ? [start, reach ?? start] : [from, to];
  const [low, high] = ends.map((date) => date && unit(date)).sort((a, b) => (a ?? 0) - (b ?? 0));
  const placeOf = (value?: number | null) => dates.findIndex((date) => unit(date) === value);

  // Persian and Thai have a calendar of their own, but the days below are always those of this one.
  const say = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { calendar: "gregory", ...options });
  const { format: digits } = new Intl.NumberFormat(locale, { useGrouping: false });
  const week = dates.slice(0, 7);
  const shortNames = week.map(say({ weekday: "short" }).format);
  // Arabic and Persian have no short names for the days. One letter fits.
  const dayNames = shortNames.some((name) => name.length > 6) ? week.map(say({ weekday: "narrow" }).format) : shortNames;
  const title = {
    days: say({ month: "long", year: "numeric" }).format(page),
    months: digits(year),
    years: `${digits(page.getFullYear())} – ${digits(page.getFullYear() + 11)}`,
  }[view];
  const cellText = {
    days: (date: Date) => digits(date.getDate()),
    months: say({ month: "short" }).format,
    years: (date: Date) => digits(date.getFullYear()),
  }[view];
  const cellName = {
    days: say({ dateStyle: "full" }),
    months: say({ month: "long", year: "numeric" }),
    years: say({ year: "numeric" }),
  }[view];

  function goTo(date: Date) {
    setCursor(clamp(date));
    setReach(clamp(date));
  }

  function press(date: Date) {
    if (isOff(date)) return;
    goTo(view === "days" ? date : new Date(date.getFullYear(), view === "years" ? cursor.getMonth() : date.getMonth(), 1));
    if (view === "days") onPick(date);
    else setView(view === "years" ? "months" : "days");
  }

  function moveWithKeys(event: KeyboardEvent<HTMLDivElement>) {
    const forward = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
    const column = placeOf(unit(cursor)) % columns;
    const next = {
      ArrowLeft: () => step(cursor, -forward),
      ArrowRight: () => step(cursor, forward),
      ArrowUp: () => step(cursor, -columns),
      ArrowDown: () => step(cursor, columns),
      Home: () => step(cursor, -column),
      End: () => step(cursor, columns - 1 - column),
      PageUp: () => addMonths(cursor, event.shiftKey ? -12 : -pageMonths),
      PageDown: () => addMonths(cursor, event.shiftKey ? 12 : pageMonths),
    }[event.key];
    if (!next) return;
    event.preventDefault();
    goTo(next());
  }

  const arrows = [
    { by: -pageMonths, name: text.previous, end: first && addDays(page, -1) < first, line: "m10 4-4 4 4 4" },
    { by: pageMonths, name: text.next, end: last && addMonths(page, pageMonths) > last, line: "m6 4 4 4-4 4" },
  ].map(({ by, name, end, line }) => (
    <button
      key={by < 0 ? "previous" : "next"}
      type="button"
      aria-label={name}
      aria-disabled={end || undefined}
      onClick={() => !end && goTo(addMonths(cursor, by))}
      className={cn(smallButtonClassName, "w-8")}
    >
      <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-4 rtl:rotate-180">
        <path d={line} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  ));

  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        {arrows[0]}
        <button
          type="button"
          aria-disabled={view === "years" || undefined}
          onClick={() => setView(view === "days" ? "months" : "years")}
          className={cn(smallButtonClassName, "px-3 font-bold aria-disabled:cursor-default aria-disabled:opacity-100 aria-disabled:hover:bg-transparent")}
        >
          <span aria-live="polite">{title}</span>
          {view !== "years" && <span className="sr-only">, {text.zoomOut}</span>}
        </button>
        {arrows[1]}
      </div>
      <div
        ref={grid}
        role="grid"
        aria-label={title}
        onKeyDown={moveWithKeys}
        onPointerLeave={() => setReach(null)}
      >
        {view === "days" && (
          <div role="row" className="grid grid-cols-7">
            {week.map((date, index) => (
              <span
                key={date.getDay()}
                role="columnheader"
                aria-label={say({ weekday: "long" }).format(date)}
                className="grid h-8 place-items-center text-xs font-medium text-muted-foreground"
              >
                {dayNames[index]}
              </span>
            ))}
          </div>
        )}
        <div className="relative isolate">
          {[low, high].map(
            (end, index) =>
              // One square for a day, two for a range.
              (index === 0 || low !== high) && (
                <Square key={index} place={placeOf(end)} columns={columns} rows={cells / columns} />
              ),
          )}
          {Array.from({ length: cells / columns }, (_, row) => (
            <div key={row} role="row" className={cn("grid", columns === 7 ? "grid-cols-7" : "grid-cols-3")}>
              {dates.slice(row * columns, (row + 1) * columns).map((date, column) => {
                const value = unit(date);
                const isEnd = value === low || value === high;
                const isBetween = low != null && high != null && value >= low && value <= high;
                const outside = view === "days" && date.getMonth() !== cursor.getMonth();

                return (
                  <div
                    key={column}
                    role="gridcell"
                    aria-selected={isBetween}
                    className={cn(
                      "relative",
                      // The gray band. As the background of the cell it would be above the black square,
                      // or pull the number below it.
                      isBetween &&
                        low !== high &&
                        "before:absolute before:inset-0 before:-z-2 before:bg-secondary forced-colors:before:border-y first:before:rounded-l-lg last:before:rounded-r-lg",
                      value === low && "before:rounded-l-lg",
                      value === high && "before:rounded-r-lg",
                    )}
                  >
                    <button
                      type="button"
                      tabIndex={value === unit(cursor) ? 0 : -1}
                      data-cursor={value === unit(cursor) || undefined}
                      aria-label={cellName.format(date)}
                      aria-current={value === unit(today) ? "date" : undefined}
                      aria-disabled={isOff(date) || undefined}
                      onClick={() => press(date)}
                      onPointerEnter={() => setReach(date)}
                      className={cn(
                        "relative grid w-full cursor-pointer place-items-center rounded-lg font-medium tabular-nums transition-colors duration-150 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring aria-disabled:cursor-not-allowed aria-disabled:line-through aria-disabled:opacity-35 motion-reduce:transition-none",
                        view === "days" ? "h-10" : "h-17",
                        isEnd ? "text-primary-foreground forced-color-adjust-none forced-colors:text-[HighlightText] forced-colors:focus-visible:outline-[Highlight]" : "not-aria-disabled:hover:bg-foreground/8",
                        outside && !isEnd && "text-muted-foreground/60",
                        // A dot under today.
                        value === unit(today) &&
                          "font-bold after:absolute after:top-1/2 after:mt-2.25 after:size-1 after:rounded-full after:bg-current forced-colors:after:bg-[CanvasText]",
                      )}
                    >
                      {cellText(date)}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The black square. It slides to whatever is picked. */
function Square({ place, columns, rows }: { place: number; columns: number; rows: number }) {
  // Out of view it fades away where it was.
  const [at, setAt] = useState(place);
  if (place >= 0 && place !== at) setAt(place);

  return (
    <span
      aria-hidden
      style={{
        width: `${100 / columns}%`,
        height: `${100 / rows}%`,
        insetInlineStart: `${((at % columns) * 100) / columns}%`,
        top: `${(Math.floor(at / columns) * 100) / rows}%`,
      }}
      className={cn(
        "absolute -z-1 rounded-lg bg-primary forced-colors:bg-[Highlight] transition-[inset-inline-start,top,opacity,scale] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        place < 0 && "scale-50 opacity-0",
      )}
    />
  );
}

/** A small calendar page with the picked day on it. */
function DayIcon({ day }: { day?: Date }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" fill="none" className="size-5 shrink-0 text-muted-foreground">
      <rect x="2.75" y="3.75" width="14.5" height="13.5" rx="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6.75 2v3M13.25 2v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      {day ? (
        <text x="10" y="14" textAnchor="middle" fill="currentColor" fontSize="8" fontWeight="700">
          {day.getDate()}
        </text>
      ) : (
        <path d="M6 9.25h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      )}
    </svg>
  );
}
