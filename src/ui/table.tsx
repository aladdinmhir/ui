"use client";

import { useState, type ReactNode } from "react";
import { cn } from "cn";
import { Checkbox } from "@/components/ui/checkbox";

type Sortable = string | number | Date | null | undefined;

export type TableColumn<Row> = {
  /** The heading of the column. */
  header: string;
  /** Lets people sort by it. `true` uses the value under `key`, a function can use anything else. */
  sort?: true | ((row: Row) => Sortable);
  /** What a cell shows. Without it, that's the value under `key`. */
  cell?: (row: Row) => ReactNode;
  /** Numbers and prices read best on the `right`. */
  align?: "left" | "right";
  /** Classes for every cell of the column, like `w-40` or `max-sm:hidden`. */
  className?: string;
} & ({ key: keyof Row & string } | { key: string; cell: (row: Row) => ReactNode });

export interface TableSort {
  /** The `key` of a column. */
  key: string;
  descending?: boolean;
}

export type TableProps<Row> = {
  /** Says what the table is about. Only screen readers get it. */
  label: string;
  columns: readonly TableColumn<Row>[];
  rows: readonly Row[];
  /** Something that is different for every row, like an id. */
  rowKey: (row: Row) => string;
  /** The order at the start. Without it, the rows stay in the order you give. */
  defaultSort?: TableSort;
  /**
   * Runs when someone presses a heading. With it, the rows stay in the order you give, so you can
   * sort them all on your server while the table only has one page of them.
   */
  onSortChange?: (sort: TableSort) => void;
  /** The language that decides the order of words, like "sv". */
  locale?: string;
  /** Shows gray bars while the rows are on their way. */
  loading?: boolean;
  /** Shown when there are no rows. */
  emptyText?: ReactNode;
  /** Something under the rows, like `Pagination`. */
  footer?: ReactNode;
  className?: string;
} & (
  | {
      /** The keys of the ticked rows. It adds a box in front of every row. */
      selected: readonly string[];
      onSelectedChange: (keys: string[]) => void;
      /** Names the box of a row for screen readers, like its title. */
      rowLabel: (row: Row) => string;
      /** Names the box that ticks all rows. */
      selectAllLabel?: string;
    }
  | { selected?: never; onSelectedChange?: never; rowLabel?: never; selectAllLabel?: never }
);

/** Rows and columns, with sorting, ticking and a loading state built in. */
export function Table<Row>({
  label,
  columns,
  rows,
  rowKey,
  defaultSort,
  onSortChange,
  locale = "en",
  loading = false,
  emptyText = "Nothing here yet.",
  footer,
  className,
  selected,
  onSelectedChange,
  rowLabel,
  selectAllLabel = "Select all",
}: TableProps<Row>) {
  const [sort, setSort] = useState(defaultSort);
  const sorted = onSortChange
    ? rows
    : sortRows(rows, columns.find(({ key }) => key === sort?.key), sort?.descending, locale);
  const ticked = rows.filter((row) => selected?.includes(rowKey(row)));

  function sortBy(key: string) {
    const next = { key, descending: sort?.key === key && !sort.descending };
    setSort(next);
    onSortChange?.(next);
  }

  /** Ticks these rows, or takes their ticks away. Rows that aren't in view, like the ones on other pages, keep theirs. */
  function tick(keys: string[], on: boolean) {
    const others = selected!.filter((key) => !keys.includes(key));
    onSelectedChange!(on ? [...others, ...keys] : others);
  }

  return (
    <div className={cn("w-full overflow-hidden rounded-xl border border-border bg-card text-sm text-card-foreground", className)}>
      <div
        // Text alone can't take the focus, and without it the keyboard can't scroll sideways.
        ref={makeScrollable}
        role="group"
        aria-label={label}
        className="overflow-x-auto focus-visible:outline-hidden focus-visible:-outline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <table aria-label={label} aria-busy={loading || undefined} className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-muted/60 text-muted-foreground">
              {selected && (
                <th scope="col" className="w-0 py-2 pr-1 pl-4">
                  <Checkbox
                    aria-label={selectAllLabel}
                    disabled={loading || !rows.length}
                    checked={rows.length > 0 && ticked.length === rows.length}
                    indeterminate={ticked.length > 0 && ticked.length < rows.length}
                    onCheckedChange={(on) => tick(rows.map(rowKey), on)}
                  />
                </th>
              )}
              {columns.map((column) => {
                const active = sort?.key === column.key;
                const right = column.align === "right";
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={active ? (sort.descending ? "descending" : "ascending") : undefined}
                    className={cn("h-10 px-4 font-semibold whitespace-nowrap", right && "text-right", column.className)}
                  >
                    {column.sort ? (
                      <button
                        type="button"
                        onClick={() => sortBy(column.key)}
                        className={cn(
                          "group/sort -mx-2 inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 font-semibold transition-colors focus-visible:outline-hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                          right && "flex-row-reverse",
                          active && "text-foreground",
                        )}
                      >
                        {column.header}
                        {/* Two small arrows say that it can be sorted. The long one shows the order, and turns around with it. */}
                        <svg
                          aria-hidden
                          viewBox="0 0 16 16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className={cn(
                            "size-3.5 transition-[rotate] duration-250 ease-[cubic-bezier(0.3,1.4,0.5,1)] motion-reduce:transition-none",
                            active && sort.descending && "rotate-180",
                          )}
                        >
                          <path d={active ? "M8 13V3M4 7l4-4 4 4" : "m5 6.5 3-3 3 3m-6 3 3 3 3-3"} />
                        </svg>
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: Math.min(rows.length || 5, 10) }, (_, row) => (
                  <tr key={row} aria-hidden className="h-13 border-t border-border">
                    {selected && <td />}
                    {columns.map((column, cell) => (
                      <td key={column.key} className={cn("px-4", column.className)}>
                        <span
                          // Uneven, like real text.
                          style={{ width: `${45 + ((row * 3 + cell * 5) % 5) * 11}%` }}
                          className={cn(
                            "block h-3 min-w-5 animate-pulse rounded-full bg-secondary motion-reduce:animate-none",
                            column.align === "right" && "ml-auto",
                          )}
                        />
                      </td>
                    ))}
                  </tr>
                ))
              : sorted.map((row) => {
                  const key = rowKey(row);
                  const isTicked = Boolean(selected?.includes(key));
                  return (
                    <tr
                      key={key}
                      className={cn(
                        "h-13 border-t border-border transition-colors duration-150 hover:bg-muted/50 motion-reduce:transition-none",
                        isTicked && "bg-muted hover:bg-muted",
                      )}
                    >
                      {selected && (
                        <td className="w-0 py-2 pr-1 pl-4">
                          <Checkbox
                            aria-label={rowLabel(row)}
                            checked={isTicked}
                            onCheckedChange={(on) => tick([key], on)}
                          />
                        </td>
                      )}
                      {columns.map((column) => (
                        <td
                          key={column.key}
                          className={cn("px-4 py-2", column.align === "right" && "text-right tabular-nums", column.className)}
                        >
                          {column.cell ? column.cell(row) : String(row[column.key as keyof Row] ?? "")}
                        </td>
                      ))}
                    </tr>
                  );
                })}
            {!loading && !rows.length && (
              <tr className="border-t border-border">
                <td colSpan={columns.length + (selected ? 1 : 0)} className="px-4 py-12 text-center text-pretty text-muted-foreground">
                  {emptyText}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {footer != null && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-2.5">{footer}</div>
      )}
    </div>
  );
}

/** Lets the keyboard into the table when it's wider than its box, and only then. */
function makeScrollable(box: HTMLDivElement | null) {
  if (!box) return;
  const observer = new ResizeObserver(() => {
    if (box.scrollWidth > box.clientWidth) box.tabIndex = 0;
    else box.removeAttribute("tabindex");
  });
  observer.observe(box);
  observer.observe(box.firstElementChild!);
  return () => observer.disconnect();
}

/** No value, an empty text, or a date that doesn't exist. */
const isEmpty = (value: Sortable) =>
  value == null || value === "" || (typeof value !== "string" && Number.isNaN(Number(value)));

/** Empty values always come last, whichever way the rest goes. */
function sortRows<Row>(rows: readonly Row[], column: TableColumn<Row> | undefined, descending = false, locale: string) {
  if (!column?.sort) return rows;
  const words = new Intl.Collator(locale, { numeric: true, sensitivity: "base" });
  const valueOf = (row: Row) =>
    (typeof column.sort === "function" ? column.sort(row) : row[column.key as keyof Row]) as Sortable;

  return [...rows].sort((rowA, rowB) => {
    const [a, b] = [valueOf(rowA), valueOf(rowB)];
    if (isEmpty(a) || isEmpty(b)) return Number(isEmpty(a)) - Number(isEmpty(b));
    const order = typeof a === "string" ? words.compare(a, String(b)) : Number(a) - Number(b);
    return descending ? -order : order;
  });
}
