"use client";

import { useId, useRef, useState } from "react";
import { Combobox } from "@base-ui/react/combobox";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { cn } from "cn";
import {
  controlClassName,
  Field,
  labelClassName,
  type AccessibleName,
  type FieldProps,
} from "@/components/ui/field-parts";
import { scrollClassName } from "@/components/ui/scroll";

/** What people read when they type something else. Translate them with the rest of your app. */
const words = {
  notATime: (example: string) => `Write a time, like ${example}.`,
  outside: (first: string, last: string) => `Pick a time from ${first} to ${last}.`,
};

export type TimePickerProps = FieldProps &
  AccessibleName & {
    /** A time of the day with 24 hours, like "09:30". */
    defaultValue?: string | null;
    /** The time, when you control it with `onValueChange`. */
    value?: string | null;
    onValueChange?: (time: string | null) => void;
    /** How many minutes there are between two times in the list. People can type the ones in between. */
    step?: number;
    /** The first time people can pick, like "08:00". */
    min?: string;
    /** The last time people can pick, like "18:00". */
    max?: string;
    /** The language, like "de". It also decides between 21:30 and 9:30 PM. */
    locale?: string;
    placeholder?: string;
    /** The name the time is sent with, as 09:30. */
    name?: string;
    required?: boolean;
    disabled?: boolean;
    labels?: Partial<typeof words>;
  };

const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const toTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** Lets people type a time the way they write it, or pick one from a list. */
export function TimePicker({
  defaultValue = null,
  value,
  onValueChange,
  step = 30,
  min = "00:00",
  max = "23:59",
  locale = "en",
  placeholder = "Pick a time",
  label,
  "aria-label": ariaLabel,
  description,
  error,
  name,
  required,
  disabled,
  labels,
  className,
}: TimePickerProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [ownValue, setOwnValue] = useState(defaultValue);
  /** What people are typing, and what's wrong with it. Before and after that, the box shows the time. */
  const [draft, setDraft] = useState<{ text: string; problem?: string } | null>(null);
  const time = value === undefined ? ownValue : value;
  // Another time from outside replaces what was wrong.
  const typed = time && draft?.problem ? null : draft;

  const clock = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" });
  // Some browsers put a special space in front of "AM". With a usual one, it's the same everywhere.
  const write = (time: string) => clock.format(new Date(2026, 0, 1, 0, toMinutes(time))).replace("\u202f", " ");
  const say = { ...words, ...labels };

  const [first, last] = [toMinutes(min), toMinutes(max)];
  const times = Array.from({ length: Math.floor((last - first) / step) + 1 }, (_, index) => {
    const time = toTime(first + index * step);
    return { time, label: write(time) };
  });
  const found = typed?.text.trim() ? findTimes(times, typed.text) : times;
  /** Where the list opens: at the picked time or the next one after it. Without a time, at nine in the morning. */
  const start = times.find((item) => item.time >= (time ?? "09:00")) ?? times[times.length - 1];

  /** What isn't a time stays in the box, so that people can fix it. Until then, there is no time. */
  function change(next: string | null, problem?: string) {
    setDraft(problem && typed ? { ...typed, problem } : null);
    if (next === time) return;
    setOwnValue(next);
    onValueChange?.(next);
  }

  /** Reads what people typed. */
  function read() {
    if (!typed) return;
    if (!typed.text.trim()) return change(null);
    // The words for the morning and the afternoon, like "AM" and "PM".
    const halves = [9, 21].map(
      (hour) => clock.formatToParts(new Date(2026, 0, 1, hour)).find(({ type }) => type === "dayPeriod")?.value,
    );
    const minutes = parseTime(typed.text, halves);
    if (minutes === null) change(null, say.notATime(write("09:30")));
    else if (minutes < first || minutes > last) change(null, say.outside(write(min), write(max)));
    else change(toTime(minutes));
  }

  return (
    <Field
      name={name}
      disabled={disabled}
      description={description}
      error={error ?? typed?.problem}
      messagesId={id}
      className={cn("group/time relative", className)}
    >
      {label != null && (
        <FieldPrimitive.Label id={`${id}-label`} className={labelClassName}>
          {label}
        </FieldPrimitive.Label>
      )}
      {/* A field of its own, because the form gets 09:30 from the end of this file, and not what is in the box. */}
      <FieldPrimitive.Root disabled={disabled} invalid={Boolean(error ?? typed?.problem) || undefined}>
        <Combobox.Root
          items={found}
          filter={null}
          itemToStringLabel={({ label }) => label}
          isItemEqualToValue={(one, other) => one.time === other.time}
          value={start ?? null}
          onValueChange={(item) => item && change(item.time)}
          inputValue={typed ? typed.text : time ? write(time) : ""}
          onInputValueChange={(text, { reason }) => reason === "input-change" && setDraft({ text })}
          onOpenChange={(open) => open && requestAnimationFrame(() => showInMiddle(list.current, start?.time))}
        >
          <Combobox.InputGroup className="relative">
            <Combobox.Input
              ref={input}
              aria-label={ariaLabel}
              aria-labelledby={label != null ? `${id}-label` : undefined}
              aria-describedby={`${id}-description ${id}-error`}
              aria-required={required}
              placeholder={placeholder}
              onKeyDown={(event) => {
                const { ariaExpanded } = event.currentTarget;
                const isOnTime = event.currentTarget.hasAttribute("aria-activedescendant");
                if (event.key === "Escape" && ariaExpanded !== "true") {
                  // Base UI would empty the box. This only takes back what people just typed.
                  event.preventBaseUIHandler();
                  if (typed) event.stopPropagation();
                  setDraft(null);
                } else if (event.key === "Enter" && typed && !isOnTime) {
                  // It reads the time, and doesn't send the form yet.
                  event.preventDefault();
                  read();
                }
              }}
              onBlur={read}
              className={cn(
                controlClassName,
                "ps-3 pe-10 tabular-nums placeholder:text-muted-foreground group-data-invalid/time:border-destructive group-data-invalid/time:focus-visible:ring-destructive/25",
              )}
            />
            <Clock time={time} />
          </Combobox.InputGroup>
          <Combobox.Portal>
            <Combobox.Positioner
              align="start"
              sideOffset={6}
              collisionPadding={8}
              className="z-50 outline-none data-empty:hidden"
            >
              <Combobox.Popup
                ref={list}
                className={cn(
                  scrollClassName,
                  "relative max-h-[min(16rem,var(--available-height))] w-(--anchor-width) min-w-32 scroll-py-1 overscroll-contain rounded-xl border border-border bg-popover text-popover-foreground shadow-lg outline-none",
                  // It leaves right away, because what's in it changes with the text.
                  "transition-opacity duration-150 data-ending-style:transition-none data-starting-style:opacity-0 motion-reduce:transition-none",
                )}
              >
                <Combobox.List className="p-1">
                  {(item: (typeof times)[number]) => (
                    <Combobox.Item
                      key={item.time}
                      value={item}
                      data-time={item.time}
                      // The list may just start here, without a picked time.
                      aria-selected={item.time === time}
                      className={cn(
                        "flex min-h-9 cursor-pointer items-center rounded-md px-2.5 py-1.5 text-sm tabular-nums outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:outline-hidden data-highlighted:-outline-offset-2",
                        item.time === time &&
                          "bg-primary text-primary-foreground forced-color-adjust-none data-highlighted:bg-primary data-highlighted:text-primary-foreground forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]",
                      )}
                    >
                      {item.label}
                    </Combobox.Item>
                  )}
                </Combobox.List>
              </Combobox.Popup>
            </Combobox.Positioner>
          </Combobox.Portal>
        </Combobox.Root>
      </FieldPrimitive.Root>
      {/* What a form sends and checks. Pressing the label ends up here, so it passes the focus on. */}
      <FieldPrimitive.Control
        value={time ?? ""}
        required={required}
        tabIndex={-1}
        aria-hidden
        onFocus={() => input.current?.focus()}
        className="pointer-events-none absolute bottom-0 left-0 size-px opacity-0"
      />
    </Field>
  );
}

/** Scrolls the list until a time is in the middle of it. */
function showInMiddle(list: HTMLElement | null, time = "") {
  const row = list?.querySelector<HTMLElement>(`[data-time="${time}"]`);
  if (list && row) list.scrollTop = row.offsetTop - (list.clientHeight - row.offsetHeight) / 2;
}

/** "9" finds 9:00 and 9:30, and "93" or "9:3" only 9:30. */
function findTimes<Item extends { time: string; label: string }>(times: Item[], typed: string) {
  const digits = typed.replace(/\D/g, "");
  if (!digits) return times.filter(({ label }) => label.toLowerCase().includes(typed.trim().toLowerCase()));
  const letters = typed.toLowerCase().replace(/[^\p{L}]/gu, "");
  const found = times.filter(
    ({ time, label }) =>
      [label, time, time.replace(/^0/, "")].some((text) => text.replace(/\D/g, "").startsWith(digits)) &&
      (!letters || label.toLowerCase().replace(/[^\p{L}]/gu, "").startsWith(letters)),
  );
  // "14" is two in the afternoon, and not the start of 1:45.
  const atThatHour = found.filter(({ time, label }) => [time, label].some((text) => text.match(/\d+/)?.[0] === digits));
  return digits.length === 2 && atThatHour.length ? atThatHour : found;
}

/** Understands 9, 930, 9:30, 9.30 pm and 21h30. Returns the minutes since midnight, or nothing. */
function parseTime(typed: string, [morning, afternoon]: (string | undefined)[]) {
  let text = typed.trim().toLowerCase();
  let half = "";
  for (const [letter, word] of [["a", morning], ["p", afternoon]]) {
    if (!word || !text.includes(word.toLowerCase())) continue;
    text = text.replace(word.toLowerCase(), "").trim();
    half = letter!;
  }

  const [, hourText, minuteText = "0", typedHalf = half] =
    text.match(/^(\d{1,2})(?:\s?[:.,h\s]?\s?(\d{2}))?\s?(?:h|uhr)?\s?(?:([ap])\.?\s?m?\.?)?$/) ?? [];
  if (!hourText) return null;

  let hour = Number(hourText);
  const minute = Number(minuteText);
  if (hour > 23 || minute > 59 || (typedHalf && (hour < 1 || hour > 12))) return null;
  if (typedHalf) hour = (hour % 12) + (typedHalf === "p" ? 12 : 0);
  return hour * 60 + minute;
}

/** A small clock that shows the picked time. */
function Clock({ time }: { time: string | null }) {
  const minutes = toMinutes(time ?? "03:00");
  const hands = [
    { angle: (minutes / 720) * 360, length: 2.75 },
    { angle: ((minutes % 60) / 60) * 360, length: 4.25 },
  ];
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      className="pointer-events-none absolute end-2.5 top-2.5 size-5 text-muted-foreground"
    >
      <circle cx="10" cy="10" r="7.25" />
      {hands.map(({ angle, length }) => (
        <path
          key={length}
          d={`M10 10V${10 - length}`}
          style={{ rotate: `${angle}deg` }}
          className="origin-[10px_10px]"
        />
      ))}
    </svg>
  );
}
