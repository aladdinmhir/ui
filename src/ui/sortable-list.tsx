"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cn } from "cn";

/** What screen readers hear. Translate them with the rest of your app. */
const words = {
  handle: (name: string) => `Move ${name}`,
  pickedUp: (name: string, place: number, count: number) =>
    `Picked up ${name}, number ${place} of ${count}. Move it with the arrow keys, drop it with the space bar, or press Escape to put it back.`,
  moved: (name: string, place: number, count: number) => `${name} is now number ${place} of ${count}.`,
  dropped: (name: string, place: number, count: number) => `Dropped ${name} as number ${place} of ${count}.`,
  putBack: (name: string, place: number) => `${name} is back at number ${place}.`,
};

export interface SortableListProps<Item> {
  /** Says what the list is about. Only screen readers get it. */
  label: string;
  items: readonly Item[];
  /** Something that is different for every item, like an id. */
  itemKey: (item: Item) => string;
  /** Its name, for screen readers. */
  itemLabel: (item: Item) => string;
  /** What a row shows. Without it, that's the name. */
  renderItem?: (item: Item) => ReactNode;
  /** Runs with all items in their new order. Keep it in your app, and give it back as `items`. */
  onReorder: (items: Item[]) => void;
  disabled?: boolean;
  labels?: Partial<typeof words>;
  className?: string;
}

/** The row that is on its way. Nothing changes in the list until it's dropped. */
interface Drag {
  from: number;
  /** Where it would end up right now. */
  to: number;
  /** How far the mouse or the finger moved it, in pixels. With the keyboard, it goes from place to place. */
  offset?: number;
}

/** A list that people put in their own order, with the mouse, a finger or the keyboard. */
export function SortableList<Item>({
  label,
  items,
  itemKey,
  itemLabel,
  renderItem = itemLabel,
  onReorder,
  disabled,
  labels,
  className,
}: SortableListProps<Item>) {
  const say = { ...words, ...labels };
  const list = useRef<HTMLUListElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [message, setMessage] = useState("");
  /** Where all rows are while nothing moves, from the top of the list. */
  const boxes = useRef<{ top: number; height: number }[]>([]);
  /** Where the pointer went down, from the top of the list. */
  const start = useRef(0);
  /** Where the row that was let go still was, so it can glide into its place. */
  const landing = useRef<{ key: string; offset: number }>(undefined);
  const count = items.length;

  const pointerPlace = (clientY: number) => clientY - list.current!.getBoundingClientRect().top;

  /** How far a row is from its place, while another one is on its way. */
  function shiftOf(index: number, { from, to, offset }: Drag) {
    const [box, target] = [boxes.current[from], boxes.current[to]];
    if (index === from) {
      if (offset !== undefined) return offset;
      // Going down, it ends where the bottom of the other one is. Going up, where its top is.
      return to > from ? target.top + target.height - box.height - box.top : target.top - box.top;
    }
    // The others make room for it, together with the gap.
    const next = boxes.current[from + 1] ?? box;
    const gap = from + 1 < count ? next.top - box.top - box.height : box.top - boxes.current[from - 1].top - boxes.current[from - 1].height;
    if (index > from && index <= to) return -box.height - gap;
    if (index < from && index >= to) return box.height + gap;
    return 0;
  }

  function pickUp(index: number, offset?: number) {
    boxes.current = [...list.current!.children].map((row) => {
      const { offsetTop: top, offsetHeight: height } = row as HTMLElement;
      return { top, height };
    });
    setDrag({ from: index, to: index, offset });
    setMessage(say.pickedUp(itemLabel(items[index]), index + 1, count));
  }

  /** Follows the pointer. The row is over another one as soon as it covers the middle of it. */
  function follow(from: number, clientY: number): Drag {
    const offset = pointerPlace(clientY) - start.current;
    const { top, height } = boxes.current[from];
    const middleOf = (box: { top: number; height: number }) => box.top + box.height / 2;
    const down = boxes.current.findLastIndex((box) => top + offset + height > middleOf(box));
    const up = boxes.current.findIndex((box) => top + offset < middleOf(box));
    return { from, to: offset > 0 ? Math.max(down, from) : Math.min(up < 0 ? from : up, from), offset };
  }

  function drop({ from, to, offset }: Drag) {
    const item = items[from];
    if (offset !== undefined) landing.current = { key: itemKey(item), offset: offset - shiftOf(from, { from, to }) };
    setDrag(null);
    setMessage(say.dropped(itemLabel(item), to + 1, count));
    if (to !== from) onReorder(items.toSpliced(from, 1).toSpliced(to, 0, item));
  }

  function putBack() {
    if (!drag) return;
    const item = items[drag.from];
    if (drag.offset !== undefined) landing.current = { key: itemKey(item), offset: drag.offset };
    setDrag(null);
    setMessage(say.putBack(itemLabel(item), drag.from + 1));
  }

  function moveWithKeys(event: KeyboardEvent, index: number) {
    const { key } = event;
    if (key === " " || key === "Enter") {
      event.preventDefault();
      if (event.repeat) return;
      if (drag) drop(drag);
      else pickUp(index);
    }
    if (!drag) return;
    if (key === "Escape") {
      // It only puts the row back, and doesn't close the window around it.
      event.stopPropagation();
      putBack();
    }
    const to = { ArrowUp: drag.to - 1, ArrowDown: drag.to + 1, Home: 0, End: count - 1 }[key];
    if (to === undefined) return;
    event.preventDefault();
    if (to < 0 || to >= count) return;
    // The row that is there now shows the place it goes to.
    list.current!.children[to].scrollIntoView({ block: "nearest" });
    setDrag({ from: drag.from, to });
    setMessage(say.moved(itemLabel(items[drag.from]), to + 1, count));
  }

  // At the top and at the bottom of the window, the page goes on by itself.
  const pointer = useRef(0);
  const isDragging = drag?.offset !== undefined;
  const move = useRef(() => {});
  useEffect(() => {
    move.current = () => drag && setDrag(follow(drag.from, pointer.current));
  });
  useEffect(() => {
    if (!isDragging) return;
    let frame = requestAnimationFrame(function scroll() {
      const edge = 56;
      const over = Math.min(pointer.current - edge, 0) + Math.max(pointer.current - innerHeight + edge, 0);
      if (over) {
        scrollBy({ top: over / 5, behavior: "instant" });
        move.current();
      }
      frame = requestAnimationFrame(scroll);
    });
    return () => cancelAnimationFrame(frame);
  }, [isDragging]);

  // The row is already in its new place. This lets it glide there from where people let go.
  useEffect(() => {
    if (drag || !landing.current) return;
    const { key, offset } = landing.current;
    landing.current = undefined;
    const row = list.current!.children[items.findIndex((item) => itemKey(item) === key)];
    if (!row || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    row.animate({ translate: [`0 ${offset}px`, "0 0"] }, { duration: 200, easing: "cubic-bezier(0.22,1,0.36,1)" });
  });

  return (
    <div className={cn("w-full text-sm text-foreground", className)}>
      <ul ref={list} role="list" aria-label={label} className="relative flex flex-col gap-2">
        {items.map((item, index) => {
          const isMoving = drag?.from === index;
          const isHeld = isMoving && isDragging;
          return (
            <li
              key={itemKey(item)}
              style={drag ? { translate: `0 ${shiftOf(index, drag)}px` } : undefined}
              className={cn(
                "flex min-h-12 items-center gap-1 rounded-lg border border-border bg-card py-1.5 ps-1.5 pe-4 text-card-foreground",
                // Only on the way. After that, the list has the new order, and they are there already.
                drag && !isHeld && "transition-[translate,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                isMoving && "relative z-10 border-input shadow-lg select-none",
              )}
            >
              <button
                type="button"
                aria-label={say.handle(itemLabel(item))}
                aria-pressed={isMoving}
                disabled={disabled}
                onKeyDown={(event) => moveWithKeys(event, index)}
                // Only this one. When people grab another row, the last handle loses the focus right after that.
                onBlur={() => isMoving && putBack()}
                onPointerDown={(event: PointerEvent<HTMLElement>) => {
                  if (event.button !== 0 || isDragging) return;
                  event.currentTarget.setPointerCapture(event.pointerId);
                  start.current = pointerPlace(event.clientY);
                  pointer.current = event.clientY;
                  pickUp(index, 0);
                }}
                onPointerMove={({ clientY }) => {
                  if (!isHeld) return;
                  pointer.current = clientY;
                  setDrag(follow(index, clientY));
                }}
                onPointerUp={({ clientY }) => isHeld && drop(follow(index, clientY))}
                onPointerCancel={() => isHeld && putBack()}
                // Fingers move the row, and not the `Drawer` it may be in.
                data-base-ui-swipe-ignore=""
                className={cn(
                  "grid size-9 shrink-0 cursor-grab touch-none place-items-center rounded-md text-muted-foreground transition-colors focus-visible:outline-hidden enabled:hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-35 motion-reduce:transition-none",
                  isMoving && "cursor-grabbing text-foreground",
                )}
              >
                <svg aria-hidden viewBox="0 0 16 16" fill="currentColor" className="size-4">
                  {[3.5, 8, 12.5].flatMap((y) => [5.5, 10.5].map((x) => <circle key={`${x} ${y}`} cx={x} cy={y} r="1.25" />))}
                </svg>
              </button>
              <div className="min-w-0 flex-1">{renderItem(item)}</div>
            </li>
          );
        })}
      </ul>
      <span role="status" className="sr-only">
        {message}
      </span>
    </div>
  );
}
