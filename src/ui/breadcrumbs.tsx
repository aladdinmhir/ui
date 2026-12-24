"use client";

import type { ReactElement, ReactNode } from "react";
import { useRender } from "@base-ui/react/use-render";
import { Menu, MenuContent, MenuLink, MenuTrigger } from "@/components/ui/menu";

export interface Crumb {
  label: ReactNode;
  /** Leave it out for the last one, the page people are on. */
  href?: string;
  /** Your router's link, like `render: <Link to="/projects" />`. */
  render?: ReactElement;
}

export interface BreadcrumbsProps {
  /** The way to this page, from the top down. */
  items: readonly Crumb[];
  /** With more than this, the ones in the middle move into a small menu. */
  maxItems?: number;
  /** Names the list for screen readers. */
  label?: string;
  /** Name of the button for the ones in the middle. */
  moreLabel?: string;
  className?: string;
}

/** Shows where a page is, and the way back up. */
export function Breadcrumbs({
  items,
  maxItems = 4,
  label = "Breadcrumbs",
  moreLabel = "Show the pages in between",
  className,
}: BreadcrumbsProps) {
  // The first one and the last two say the most.
  const hidden = items.length > Math.max(maxItems, 3) ? items.slice(1, -2) : [];
  const shown = items.filter((item) => !hidden.includes(item));

  return (
    <nav aria-label={label} className={className}>
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-0.5 text-sm">
        {shown.map((item, index) => (
          <li key={index} className="flex min-w-0 items-center gap-1">
            {index > 0 && <Arrow />}
            {index === 1 && hidden.length > 0 && (
              <>
                <Menu>
                  <MenuTrigger
                    aria-label={moreLabel}
                    className="grid h-7 w-8 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors focus-visible:outline-hidden hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-accent data-popup-open:text-accent-foreground motion-reduce:transition-none"
                  >
                    <svg aria-hidden viewBox="0 0 16 16" fill="currentColor" className="size-4">
                      <circle cx="3.5" cy="8" r="1.25" />
                      <circle cx="8" cy="8" r="1.25" />
                      <circle cx="12.5" cy="8" r="1.25" />
                    </svg>
                  </MenuTrigger>
                  <MenuContent>
                    {hidden.map((page, position) => (
                      <MenuLink key={position} href={page.href} render={page.render}>
                        {page.label}
                      </MenuLink>
                    ))}
                  </MenuContent>
                </Menu>
                <Arrow />
              </>
            )}
            {index === shown.length - 1 ? (
              <span aria-current="page" className="truncate px-1.5 py-1 font-semibold text-foreground">
                {item.label}
              </span>
            ) : (
              <CrumbLink {...item} />
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function CrumbLink({ label, href, render = <a /> }: Crumb) {
  return useRender({
    render,
    props: {
      ...(href && { href }),
      className:
        "truncate rounded-md px-1.5 py-1 text-muted-foreground no-underline transition-colors focus-visible:outline-hidden hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
      children: label,
    },
  });
}

function Arrow() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-3.5 shrink-0 text-muted-foreground/70 rtl:rotate-180">
      <path d="m6 4 4 4-4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
