"use client";

import type { ReactElement, ReactNode } from "react";
import { NavigationMenu as NavigationMenuPrimitive } from "@base-ui/react/navigation-menu";
import { cn } from "cn";
import { scrollClassName } from "@/components/ui/scroll";

export interface NavigationLink {
  label: string;
  /** One short sentence about the page. Only the links that open show it. */
  description?: ReactNode;
  /** A small picture. Only the links that open show it. */
  icon?: ReactNode;
  href: string;
  /** Your router's link, like `render={<Link to="/prices" />}`. */
  render?: ReactElement;
  /** Whether people are on this page. */
  current?: boolean;
}

export interface NavigationMenuProps {
  /** Names the links for screen readers, such as "Main". */
  "aria-label": string;
  /** Links, and groups of links that open under their name. */
  items: readonly (NavigationLink | { label: string; links: readonly NavigationLink[] })[];
  className?: string;
}

const itemClassName =
  "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-semibold whitespace-nowrap text-muted-foreground no-underline transition-colors select-none focus-visible:outline-hidden hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-accent data-popup-open:text-accent-foreground motion-reduce:transition-none";

/** The links at the top of a website. The box under them changes its size, and doesn't close in between. */
export function NavigationMenu({ items, className, ...props }: NavigationMenuProps) {
  return (
    <NavigationMenuPrimitive.Root className={cn("text-foreground", className)} {...props}>
      <NavigationMenuPrimitive.List className="flex flex-wrap items-center gap-0.5">
        {items.map((item) => (
          <NavigationMenuPrimitive.Item key={item.label}>
            {"links" in item ? (
              <>
                <NavigationMenuPrimitive.Trigger
                  className={cn(itemClassName, "pe-2", item.links.some(({ current }) => current) && "text-foreground")}
                >
                  {item.label}
                  <NavigationMenuPrimitive.Icon className="transition-transform duration-200 data-popup-open:rotate-180 motion-reduce:transition-none">
                    <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-4">
                      <path d="m4.5 6.25 3.5 3.5 3.5-3.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </NavigationMenuPrimitive.Icon>
                </NavigationMenuPrimitive.Trigger>
                <NavigationMenuPrimitive.Content
                  // In the page from the start, so that search engines find the links too.
                  keepMounted
                  className={cn(
                    "w-[min(35rem,100vw-2rem)] transition-[opacity,translate] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    "data-ending-style:opacity-0 data-starting-style:opacity-0",
                    // They come from the side the mouse is going to.
                    "data-starting-style:data-[activation-direction=left]:-translate-x-8 data-starting-style:data-[activation-direction=right]:translate-x-8",
                    "data-ending-style:data-[activation-direction=left]:translate-x-8 data-ending-style:data-[activation-direction=right]:-translate-x-8",
                    item.links.length < 3 && "sm:w-72",
                  )}
                >
                  <ul className={cn("grid gap-0.5 p-1.5", item.links.length > 2 && "sm:grid-cols-2")}>
                    {item.links.map((link) => (
                      <li key={link.label}>
                        <NavigationMenuPrimitive.Link
                          closeOnClick
                          href={link.href}
                          render={link.render}
                          active={link.current}
                          className="flex h-full gap-3 rounded-lg p-2.5 text-sm no-underline transition-colors focus-visible:outline-hidden hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-active:bg-accent motion-reduce:transition-none [&_svg:not([class*='size-'])]:size-5"
                        >
                          {link.icon != null && <span className="shrink-0 text-muted-foreground">{link.icon}</span>}
                          <span className="min-w-0">
                            <span className="block font-semibold">{link.label}</span>
                            {link.description != null && (
                              <span className="mt-0.5 block text-pretty text-muted-foreground">{link.description}</span>
                            )}
                          </span>
                        </NavigationMenuPrimitive.Link>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuPrimitive.Content>
              </>
            ) : (
              <NavigationMenuPrimitive.Link
                href={item.href}
                render={item.render}
                active={item.current}
                className={cn(itemClassName, "data-active:text-foreground")}
              >
                {item.label}
              </NavigationMenuPrimitive.Link>
            )}
          </NavigationMenuPrimitive.Item>
        ))}
      </NavigationMenuPrimitive.List>
      <NavigationMenuPrimitive.Portal>
        <NavigationMenuPrimitive.Positioner
          align="start"
          sideOffset={8}
          collisionPadding={16}
          // Below the links, or above them when there is no room. Never next to them.
          collisionAvoidance={{ side: "flip", fallbackAxisSide: "none" }}
          className={cn(
            "z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) outline-none",
            "transition-[top,left,right,bottom] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-instant:transition-none motion-reduce:transition-none",
            // A bridge over the gap, so it stays open while the mouse goes down to it.
            "before:absolute before:inset-x-0 before:-top-2 before:h-2 before:content-[''] data-[side=top]:before:top-full",
          )}
        >
          <NavigationMenuPrimitive.Popup
            className={cn(
              "relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-lg outline-none",
              "transition-[opacity,scale,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none",
            )}
          >
            <NavigationMenuPrimitive.Viewport className={cn(scrollClassName, "relative size-full max-h-(--available-height) overflow-x-hidden")} />
          </NavigationMenuPrimitive.Popup>
        </NavigationMenuPrimitive.Positioner>
      </NavigationMenuPrimitive.Portal>
    </NavigationMenuPrimitive.Root>
  );
}
