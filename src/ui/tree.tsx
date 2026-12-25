"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "cn";

export interface TreeItem {
  id: string;
  label: string;
  /** A small picture in front of the text. */
  icon?: ReactNode;
  /** Something short at the end, like how many there are. */
  hint?: ReactNode;
  /** What is inside. It can be empty, like a folder without files. */
  children?: readonly TreeItem[];
}

export interface TreeProps {
  /** Says what the tree shows. Only screen readers get it. */
  label: string;
  items: readonly TreeItem[];
  /** The ids of the ones that are open at the start. */
  defaultExpanded?: readonly string[];
  /** The ids of the ones that are open, when you control them with `onExpandedChange`. */
  expanded?: readonly string[];
  onExpandedChange?: (ids: string[]) => void;
  defaultSelected?: string;
  /** The id of the one people are on, when you control it with `onSelectedChange`. */
  selected?: string | null;
  onSelectedChange?: (id: string) => void;
  /** Shown inside an open one with nothing in it. */
  emptyText?: ReactNode;
  className?: string;
}

/** A row of the tree. */
interface Row {
  item: TreeItem;
  level: number;
  /** Its place under the same parent, and how many there are. */
  place: number;
  count: number;
  parent?: string;
}

/** Things inside of things, like folders and files. */
export function Tree({
  label,
  items,
  defaultExpanded = [],
  expanded,
  onExpandedChange,
  defaultSelected,
  selected,
  onSelectedChange,
  emptyText = "Empty",
  className,
}: TreeProps) {
  const [ownExpanded, setOwnExpanded] = useState(defaultExpanded);
  const [ownSelected, setOwnSelected] = useState<string | null>(defaultSelected ?? null);
  const open = expanded ?? ownExpanded;
  const picked = selected === undefined ? ownSelected : selected;

  const tree = useRef<HTMLDivElement>(null);
  /** The row the keyboard is on. */
  const [current, setCurrent] = useState(picked);
  /** The letters of a name, while someone types it. */
  const typed = useRef<{ text: string; timer?: ReturnType<typeof setTimeout> }>({ text: "" });

  useEffect(() => () => clearTimeout(typed.current.timer), []);

  /** Only the ones in view, from top to bottom. */
  const rowsOf = (items: readonly TreeItem[], level = 1, parent?: string): Row[] =>
    items.flatMap((item, index) => [
      { item, level, parent, place: index + 1, count: items.length },
      ...(open.includes(item.id) ? rowsOf(item.children ?? [], level + 1, item.id) : []),
    ]);
  const rows = rowsOf(items);
  // The keyboard gets in where people were. If that row is gone, at the top.
  const entry = rows.find(({ item }) => item.id === current)?.item.id ?? rows[0]?.item.id;

  function toggle(id: string) {
    const next = open.includes(id) ? open.filter((other) => other !== id) : [...open, id];
    setOwnExpanded(next);
    onExpandedChange?.(next);
  }

  function select(id: string) {
    setOwnSelected(id);
    onSelectedChange?.(id);
  }

  const goTo = (row?: Row) => row && tree.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(row.item.id)}"]`)?.focus();

  function moveWithKeys(event: KeyboardEvent, row: Row) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const { item, parent } = row;
    const index = rows.indexOf(row);
    const isOpen = open.includes(item.id);
    const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";

    const run = {
      ArrowUp: () => goTo(rows[index - 1]),
      ArrowDown: () => goTo(rows[index + 1]),
      Home: () => goTo(rows[0]),
      End: () => goTo(rows.at(-1)),
      Enter: () => press(item),
      " ": () => press(item),
      [isRtl ? "ArrowLeft" : "ArrowRight"]: () => {
        if (item.children && !isOpen) toggle(item.id);
        else if (item.children?.length) goTo(rows[index + 1]);
      },
      [isRtl ? "ArrowRight" : "ArrowLeft"]: () => {
        if (item.children && isOpen) toggle(item.id);
        else goTo(rows.find(({ item }) => item.id === parent));
      },
    }[event.key];

    if (run) {
      event.preventDefault();
      run();
    } else if (event.key.length === 1) {
      const search = typed.current;
      clearTimeout(search.timer);
      search.timer = setTimeout(() => (search.text = ""), 600);
      search.text += event.key.toLowerCase();
      // One letter goes on to the next name with it. A whole word may already be this one.
      const from = index + (search.text.length > 1 ? 0 : 1);
      goTo([...rows.slice(from), ...rows.slice(0, from)].find(({ item }) => item.label.toLowerCase().startsWith(search.text)));
    }
  }

  function press(item: TreeItem) {
    select(item.id);
    if (item.children) toggle(item.id);
  }

  return (
    <div ref={tree} role="tree" aria-label={label} className={cn("w-full text-sm text-foreground", className)}>
      {rows.map((row) => {
        const { item, level, place, count } = row;
        const isOpen = open.includes(item.id);
        const isPicked = item.id === picked;
        return (
          <div key={item.id} className="transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0">
            <div
              role="treeitem"
              data-id={item.id}
              aria-level={level}
              aria-posinset={place}
              aria-setsize={count}
              aria-expanded={item.children && isOpen}
              aria-selected={isPicked}
              tabIndex={item.id === entry ? 0 : -1}
              onFocus={() => setCurrent(item.id)}
              onKeyDown={(event) => moveWithKeys(event, row)}
              onClick={() => press(item)}
              className={cn(
                "flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2 transition-colors duration-100 select-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset pointer-coarse:min-h-10 motion-reduce:transition-none",
                isPicked
                  ? "bg-accent font-medium text-accent-foreground forced-color-adjust-none forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]"
                  : "hover:bg-accent/60",
              )}
            >
              <Lines level={level} />
              <svg
                aria-hidden
                viewBox="0 0 16 16"
                fill="none"
                className={cn(
                  "size-4 shrink-0 text-muted-foreground transition-[rotate] duration-200 motion-reduce:transition-none forced-colors:text-current",
                  isOpen ? "rotate-90" : "rtl:rotate-180",
                  !item.children && "invisible",
                )}
              >
                <path d="m6 4 4 4-4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {item.icon != null && (
                <span aria-hidden className="-ms-1 grid shrink-0 place-items-center text-muted-foreground *:[svg]:size-4 forced-colors:text-current">
                  {item.icon}
                </span>
              )}
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {item.hint != null && (
                <span className="shrink-0 text-xs text-muted-foreground tabular-nums forced-colors:text-current">{item.hint}</span>
              )}
            </div>
            {isOpen && item.children?.length === 0 && (
              <div className="flex min-h-8 items-center gap-2 px-2 text-muted-foreground">
                <Lines level={level + 1} />
                <span className="ps-6">{emptyText}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** A thin line for every level, down from the arrow above. */
const Lines = ({ level }: { level: number }) =>
  Array.from({ length: level - 1 }, (_, index) => (
    <span key={index} aria-hidden className="-me-1 ms-[0.4375rem] self-stretch border-s border-border pe-1" />
  ));
