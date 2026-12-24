"use client";

import { useId, useRef, useState, type CSSProperties, type SyntheticEvent } from "react";
import { cn } from "cn";
import {
  ChartBubble,
  ChartTotal,
  colorOf,
  useTapElsewhere,
  type ChartColor,
} from "@/components/ui/chart-parts";

// In this order, slices that touch look different to color-blind people too. There are six,
// because more slices than that are hard to read.
const order: ChartColor[] = ["blue", "pink", "yellow", "red", "cyan", "orange"];

export interface PieSlice {
  /** Each slice needs a different one. */
  name: string;
  /** Zero or more. */
  value: number;
  /**
   * One of ours, or any CSS color that black text is easy to read on. Without it, a slice gets the
   * next one of ours.
   */
  color?: ChartColor;
}

export interface PieChartProps {
  /**
   * The parts, in the order they go around, from the top to the right. With more than six, the
   * smallest ones become one gray slice. Leave it undefined while it's still loading.
   */
  data: readonly PieSlice[] | undefined;
  /** What all the parts are together. It comes after the total, like "visitors this month". */
  label: string;
  /** How to write the values, like { style: "currency", currency: "EUR" }. */
  format?: Intl.NumberFormatOptions;
  /** How to write numbers, like "en-GB" or "fr". */
  locale?: string;
  /** The name of the gray slice. Translate it with the rest of your app. */
  otherLabel?: string;
  className?: string;
}

/** A whole and its parts: a pie, and a list with the same colors and all the numbers. */
export function PieChart({
  data,
  label,
  format,
  locale = "en",
  otherLabel = "Other",
  className,
}: PieChartProps) {
  const titleId = useId();
  const chart = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [spot, setSpot] = useState<Spot>();
  useTapElsewhere(chart, setSpot);

  const number = new Intl.NumberFormat(locale, format);
  const percent = new Intl.NumberFormat(locale, { style: "percent" });
  const slices = cut(fold(data ?? [], otherLabel));
  const total = slices.reduce((sum, { value }) => sum + value, 0);
  const shareOf = (value: number) => {
    const share = total && value / total;
    // Something is never nothing.
    return share > 0 && share < 0.005 ? `<${percent.format(0.01)}` : percent.format(share);
  };

  function show({ target }: SyntheticEvent) {
    const part = (target as Element).closest<HTMLElement | SVGElement>("[data-slice]");
    if (!part) return setSpot(undefined);
    const slice = Number(part.dataset.slice);
    const { offsetTop, offsetHeight } = list.current!.children[slice] as HTMLElement;
    setSpot({ slice, isOnPie: part instanceof SVGElement, top: offsetTop, height: offsetHeight });
  }

  const pointed = spot && slices[spot.slice];

  return (
    <div
      ref={chart}
      aria-busy={!data}
      // A finger that lands on the pie may only want to scroll the page, so that one has to tap.
      onPointerOver={(event) => event.pointerType !== "touch" && show(event)}
      onPointerLeave={(event) => event.pointerType !== "touch" && setSpot(undefined)}
      onClick={show}
      className={cn("@container w-2xl max-w-full text-foreground", className)}
    >
      <div className="grid gap-y-5 @lg:grid-cols-[16rem_minmax(0,1fr)] @lg:gap-x-12 @lg:gap-y-4">
        <ChartTotal
          id={titleId}
          value={data && number.format(total)}
          className="@lg:col-start-2 @lg:self-end"
        >
          {label}
        </ChartTotal>

        {/* The list says all of it in words, so screen readers can skip the drawing. */}
        <div
          aria-hidden
          className="relative mx-auto aspect-square w-full max-w-64 @lg:col-start-1 @lg:row-span-2 @lg:row-start-1 @lg:self-center"
        >
          <svg viewBox="-100 -100 200 200" className="block size-full overflow-visible">
            {total === 0 && (
              <circle
                r={radius}
                className={cn("fill-muted", !data && "animate-pulse motion-reduce:animate-none")}
              />
            )}
            {slices.map(
              ({ name, value, color, from, to, x, y, isWhole }, i) =>
                value > 0 && (
                  <g
                    key={name}
                    style={{ "--slice": i } as CSSProperties}
                    className="pointer-events-none scale-100 transition-[scale] delay-[calc(var(--slice)*60ms)] duration-500 ease-[cubic-bezier(0.3,1.4,0.5,1)] motion-reduce:transition-none starting:scale-0"
                  >
                    <g
                      style={{ translate: i === spot?.slice ? `${x * lift}px ${y * lift}px` : "0px" }}
                      className="transition-[translate] duration-300 ease-[cubic-bezier(0.3,1.4,0.5,1)] motion-reduce:transition-none"
                    >
                      <path
                        d={isWhole ? outlineOf(from, to, 0, 0) : outlineOf(from, to, gap, corner)}
                        style={{ fill: color }}
                        className="transition-[d,fill] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                      />
                      {value / total >= 0.07 && (
                        <text
                          style={{ translate: `${x * middle}px ${y * middle}px` }}
                          textAnchor="middle"
                          dominantBaseline="central"
                          className="fill-[#0f0f0f] text-[13px] font-bold forced-color-adjust-none transition-[translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                        >
                          {shareOf(value)}
                        </text>
                      )}
                    </g>
                  </g>
                ),
            )}
            {/* What the mouse meets. These stay in place, so a slice can't slip away from under it. */}
            {slices.map(
              ({ name, value, from, to }, i) =>
                value > 0 && (
                  <path
                    key={name}
                    data-slice={i}
                    d={outlineOf(from, to, 0, 0, radius + lift)}
                    fill="transparent"
                  />
                ),
            )}
          </svg>
          {pointed && spot.isOnPie && (
            <div
              style={{
                translate: `${pointed.x * (middle + lift) * 0.5}% ${pointed.y * (middle + lift) * 0.5}%`,
              }}
              className="pointer-events-none absolute inset-0 z-10 transition-[translate] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            >
              <div className="absolute top-1/2 left-1/2 size-5 -translate-1/2">
                <ChartBubble value={number.format(pointed.value)} share={0.5 + pointed.x / 4}>
                  {pointed.name}, {shareOf(pointed.value)}
                </ChartBubble>
              </div>
            </div>
          )}
        </div>

        <div className="relative isolate -mx-3 @lg:col-start-2 @lg:self-start">
          {/* The highlight slides to whichever slice is pointed at. */}
          {pointed && (
            <div
              aria-hidden
              style={{ height: spot.height, translate: `0 ${spot.top}px` }}
              className="absolute inset-x-0 top-0 -z-1 rounded-lg bg-muted transition-[translate,height,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none starting:opacity-0"
            />
          )}
          <ul ref={list} aria-labelledby={titleId}>
            {slices.map(({ name, value, color }, i) => (
              <li key={name} data-slice={i} className="flex items-center gap-3 px-3 py-2">
                <span
                  aria-hidden
                  style={{ background: color }}
                  className="size-3 shrink-0 rounded-[32%] forced-color-adjust-none"
                />
                <span className="mr-auto min-w-0 font-semibold wrap-break-word">{name}</span>
                <span className="text-muted-foreground tabular-nums">{number.format(value)}</span>
                <span className="w-11 shrink-0 text-right font-bold tabular-nums">
                  {shareOf(value)}
                </span>
              </li>
            ))}
            {!data &&
              [28, 24, 32, 20].map((width) => (
                <li key={width} aria-hidden className="px-3 py-3">
                  <div
                    style={{ width: `${width * 2}%` }}
                    className="h-4 animate-pulse rounded-full bg-muted motion-reduce:animate-none"
                  />
                </li>
              ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** The slice under the mouse or a tap, and where its row in the list is. */
interface Spot {
  slice: number;
  /** Only the pie needs a bubble. In the list, the numbers are right there. */
  isOnPie: boolean;
  top: number;
  height: number;
}

// The middle of the drawing is at 0, 0, and the pie is 200 wide.
const radius = 100;
const gap = 2.6;
const corner = 12;
/** How far from the middle the percentages are. */
const middle = 64;
/** How far a slice comes out when someone points at it. */
const lift = 7;

/** With too many slices, the smallest ones are added up. */
function fold(data: readonly PieSlice[], otherLabel: string): readonly PieSlice[] {
  if (data.length <= order.length) return data;
  const biggest = data
    .filter(({ name }) => name !== otherLabel)
    .sort((a, b) => b.value - a.value)
    .slice(0, order.length - 1);
  const rest = data.filter((slice) => !biggest.includes(slice));
  return [
    ...data.filter((slice) => biggest.includes(slice)),
    { name: otherLabel, value: rest.reduce((sum, { value }) => sum + value, 0), color: "gray" },
  ];
}

/** Gives each slice its color and its place: where it starts and ends, and which way it points. */
function cut(data: readonly PieSlice[]) {
  const total = data.reduce((sum, { value }) => sum + value, 0);
  // Even the smallest slice is big enough to see and to point at.
  const sizes = data.map(({ value }) => (value > 0 ? Math.max(value / total, 0.015) : 0));
  const whole = sizes.reduce((sum, size) => sum + size, 0);
  // The server and the browser don't agree on the last digits of a sine.
  const round = (number: number) => Math.round(number * 1e4) / 1e4;
  let to = 0;
  return data.map(({ name, value, color }, i) => {
    const from = to;
    to += whole && (sizes[i] / whole) * 2 * Math.PI;
    const half = (from + to) / 2;
    // A slice that is the whole pie doesn't point anywhere.
    const isWhole = value > 0 && value === total;
    return {
      name,
      value,
      color: colorOf(color ?? order[i]),
      from,
      to,
      x: isWhole ? 0 : round(Math.sin(half)),
      y: isWhole ? 0 : round(-Math.cos(half)),
      isWhole,
    };
  });
}

/** Draws a slice with round corners. The angles start at the top, and a full turn is two times PI. */
function outlineOf(from: number, to: number, gap: number, corner: number, size = radius) {
  const half = (to - from) / 2;
  const sin = Math.sin(Math.min(half, Math.PI / 2));
  const off = gap / 2;
  // In a thin slice, both corners together make one round end.
  const round = Math.max(0, Math.min(corner, (size * sin - off) / (1 + sin)));
  const turn = Math.asin((off + round) / (size - round));
  const reach = Math.sqrt((size - round) ** 2 - (off + round) ** 2);

  /** A point at a distance from the middle, and if it's on a side, moved away from the next slice. */
  const point = (angle: number, distance: number, aside = 0) => {
    const x = Math.sin(angle) * distance + Math.cos(angle) * aside;
    const y = -Math.cos(angle) * distance + Math.sin(angle) * aside;
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  };
  const curve = (bend: number, end: string) => `A${bend.toFixed(2)} ${bend.toFixed(2)} 0 0 1 ${end}`;

  return [
    `M${point(from + half, off / sin)}`,
    `L${point(from, reach, off)}`,
    curve(round, point(from + turn, size)),
    // In two parts, so that a slice of more than half needs nothing special.
    curve(size, point(from + half, size)),
    curve(size, point(to - turn, size)),
    curve(round, point(to, reach, -off)),
    "Z",
  ].join("");
}
