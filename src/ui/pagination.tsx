import type { ReactNode } from "react";
import { cn } from "cn";

export interface PageLinkProps {
  href: string;
  className: string;
  children: ReactNode;
  "aria-label": string;
  "aria-current"?: "page";
  "aria-disabled"?: boolean;
  tabIndex?: number;
}

export type PaginationProps = {
  /** The page people are on. The first one is 1. */
  page: number;
  pageCount: number;
  /** Names the list for screen readers. */
  label?: string;
  previousLabel?: string;
  nextLabel?: string;
  /** What screen readers say for each number. */
  pageLabel?: (page: number) => string;
  /** Phones show this instead of all the numbers. */
  positionLabel?: (page: number, pageCount: number) => ReactNode;
  className?: string;
} & (
  | { onPageChange: (page: number) => void; hrefFor?: never; renderLink?: never }
  | {
      /** The address of a page. Use it when every page has its own. */
      hrefFor: (page: number) => string;
      /** Your router's link, like `(props) => <Link {...props} />`. */
      renderLink?: (props: PageLinkProps) => ReactNode;
      onPageChange?: never;
    }
);

/** Always gives the same number of places, so the arrows stay where they are. `null` is a gap. */
function getPlaces(page: number, pageCount: number) {
  const from = (first: number, amount: number) => Array.from({ length: amount }, (_, index) => first + index);
  if (pageCount <= 7) return from(1, pageCount);
  if (page <= 4) return [...from(1, 5), null, pageCount];
  if (page >= pageCount - 3) return [1, null, ...from(pageCount - 4, 5)];
  return [1, null, page - 1, page, page + 1, null, pageCount];
}

/** Goes through a long list, page by page. The black square slides to the page people are on. */
export function Pagination({
  page,
  pageCount: givenCount,
  onPageChange,
  hrefFor,
  renderLink = (props) => <a {...props} />,
  label = "Pagination",
  previousLabel = "Previous page",
  nextLabel = "Next page",
  pageLabel = (number) => `Page ${number}`,
  positionLabel = (number, all) => `${number} of ${all}`,
  className,
}: PaginationProps) {
  // An empty list is still one page.
  const pageCount = Math.max(givenCount, 1);
  const places = getPlaces(page, pageCount);
  const place = places.indexOf(page);

  function step(target: number, name: string, children: ReactNode) {
    const current = target === page;
    const possible = target >= 1 && target <= pageCount;
    const props = {
      "aria-label": name,
      "aria-current": current ? ("page" as const) : undefined,
      className: cn(
        "relative grid size-9 place-items-center rounded-lg text-sm font-semibold no-underline tabular-nums transition-colors duration-150 select-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none",
        current ? "text-primary-foreground forced-color-adjust-none forced-colors:text-[HighlightText] forced-colors:focus-visible:outline-[Highlight]" : "text-foreground",
        possible ? !current && "cursor-pointer hover:bg-accent" : "cursor-not-allowed opacity-35",
        !possible && hrefFor && "pointer-events-none",
      ),
      // At the end the arrow stays what it is, so the keyboard doesn't lose its place.
      "aria-disabled": !possible || undefined,
      children,
    };

    if (hrefFor) return renderLink({ href: hrefFor(possible ? target : page), tabIndex: possible ? undefined : -1, ...props });
    return <button type="button" onClick={() => possible && !current && onPageChange?.(target)} {...props} />;
  }

  return (
    <nav aria-label={label} className={cn("flex w-fit items-center gap-1", className)}>
      {/* A shorter list, after a search for example, can leave people on a page that is gone. This leads back. */}
      {step(Math.min(page - 1, pageCount), previousLabel, <Arrow className="rotate-180 rtl:rotate-0" />)}
      <span className="px-2 text-sm font-semibold text-foreground tabular-nums sm:hidden">
        {positionLabel(page, pageCount)}
      </span>
      <ol className="relative hidden gap-1 sm:flex">
        {place >= 0 && (
          <li
            aria-hidden
            style={{ insetInlineStart: `${place * 2.5}rem` }}
            className="absolute top-0 size-9 rounded-lg bg-primary forced-colors:bg-[Highlight] transition-[inset-inline-start] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          />
        )}
        {places.map((number, index) => (
          // Its own number, so the focus stays on the one people pressed when the others move.
          <li key={number ?? `gap-${index}`}>
            {number ? (
              step(number, pageLabel(number), number)
            ) : (
              <span aria-hidden className="grid size-9 place-items-center text-sm text-muted-foreground">
                …
              </span>
            )}
          </li>
        ))}
      </ol>
      {step(page + 1, nextLabel, <Arrow className="rtl:rotate-180" />)}
    </nav>
  );
}

function Arrow({ className }: { className: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" fill="none" className={cn("size-4", className)}>
      <path d="m6 4 4 4-4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
