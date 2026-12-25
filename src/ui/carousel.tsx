"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "cn";

export interface CarouselProps {
  /** What is in it, such as "Photos of the flat". Screen readers say it. */
  label: string;
  /** Every child is one slide. */
  children: ReactNode;
  /** How wide a slide is, like `w-72`. Without it, one slide fills the whole width. */
  slideClassName?: string;
  /** Name the arrows for screen readers. Translate them with the rest of your app. */
  previousLabel?: string;
  nextLabel?: string;
  className?: string;
}

/** A row that people swipe through. The arrows go on by as many slides as fit. */
export function Carousel({
  label,
  children,
  slideClassName = "w-full",
  previousLabel = "Previous",
  nextLabel = "Next",
  className,
}: CarouselProps) {
  const row = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [{ atStart, atEnd }, setEnds] = useState({ atStart: true, atEnd: false });
  const slides = Children.toArray(children);

  useEffect(() => {
    const list = row.current!;

    const measure = () => {
      const { clientWidth, scrollWidth } = list;
      // In languages that read from right to left, this counts down from zero.
      const start = Math.abs(list.scrollLeft);
      const atStart = start < 2;
      const atEnd = start + clientWidth > scrollWidth - 2;
      setEnds((ends) => (ends.atStart === atStart && ends.atEnd === atEnd ? ends : { atStart, atEnd }));
      // Straight to the page, because this runs with every bit of scrolling.
      bar.current?.style.setProperty("width", `${(clientWidth / scrollWidth) * 100}%`);
      bar.current?.style.setProperty("inset-inline-start", `${(start / scrollWidth) * 100}%`);
    };

    const observer = new ResizeObserver(measure);
    for (const box of [list, ...list.children]) observer.observe(box);
    list.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", measure);
    };
  }, [slides.length]);

  function go(direction: 1 | -1) {
    const list = row.current!;
    const [first, second] = list.children;
    if (!second) return;
    // From one slide to the next, with the gap. It's negative from right to left, just like the scrolling.
    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    const fitting = Math.max(Math.floor((list.clientWidth + 1) / Math.abs(step)), 1);
    const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollBy({ left: direction * step * fitting, behavior: isCalm ? "instant" : "smooth" });
  }

  const arrows = [
    { name: previousLabel, isOver: atStart, go: () => go(-1), line: "m10 4-4 4 4 4" },
    { name: nextLabel, isOver: atEnd, go: () => go(1), line: "m6 4 4 4-4 4" },
  ];

  return (
    <section aria-label={label} className={cn("flex w-full flex-col gap-4", className)}>
      <ul
        ref={row}
        // Lets the arrow keys scroll it.
        tabIndex={0}
        role="list"
        aria-label={label}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain rounded-xl [scrollbar-width:none] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, index) => (
          <li key={index} className={cn("shrink-0 snap-start", slideClassName)}>
            {slide}
          </li>
        ))}
      </ul>
      {/* When all of them fit, there is nowhere to go. */}
      <div className={cn("flex items-center gap-4", atStart && atEnd && "hidden")}>
        {/* How much of the row is in view, and where. */}
        <span aria-hidden className="relative h-1 flex-1 overflow-hidden rounded-full bg-secondary forced-colors:border">
          <span
            ref={bar}
            className="absolute inset-y-0 start-0 rounded-full bg-primary forced-colors:bg-[Highlight]"
          />
        </span>
        <div className="flex gap-1.5">
          {arrows.map(({ name, isOver, go, line }) => (
            <button
              key={line}
              type="button"
              aria-label={name}
              aria-disabled={isOver || undefined}
              onClick={go}
              className="grid size-9 cursor-pointer place-items-center rounded-lg border border-border bg-background text-foreground transition-colors focus-visible:outline-hidden hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-disabled:cursor-not-allowed aria-disabled:bg-transparent aria-disabled:opacity-35 motion-reduce:transition-none"
            >
              <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-4 rtl:rotate-180">
                <path d={line} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
