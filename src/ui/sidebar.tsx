"use client";

import { createContext, useContext, useState, type ReactElement, type ReactNode } from "react";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "cn";
import { scrollClassName } from "@/components/ui/scroll";
import { Tooltip, TooltipProvider } from "@/components/ui/tooltip";

/** Whether only the icons show. The groups and links need to know. */
const Collapsed = createContext(false);

const fade = "transition-opacity duration-150 motion-reduce:transition-none";

export interface SidebarProps {
  /** Names the links for screen readers, such as "Main". */
  "aria-label": string;
  /** Your logo or the name of your app, at the top. It hides when only the icons show. */
  header?: ReactNode;
  /** `SidebarGroup`s with `SidebarLink`s. */
  children: ReactNode;
  /** Stays at the bottom, like the person who is signed in. */
  footer?: ReactNode;
  defaultCollapsed?: boolean;
  /** Whether only the icons show, when you control it with `onCollapsedChange`. */
  collapsed?: boolean;
  /** Save it, and give it back as `defaultCollapsed` the next time. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Name the button at the top. Translate them with the rest of your app. */
  collapseLabel?: string;
  expandLabel?: string;
  className?: string;
}

/** The links at the side of an app. On phones, put the same groups in a `Drawer`. */
export function Sidebar({
  header,
  children,
  footer,
  defaultCollapsed = false,
  collapsed,
  onCollapsedChange,
  collapseLabel = "Make the sidebar smaller",
  expandLabel = "Make the sidebar larger",
  className,
  ...props
}: SidebarProps) {
  const [ownCollapsed, setOwnCollapsed] = useState(defaultCollapsed);
  const isCollapsed = collapsed ?? ownCollapsed;
  const label = isCollapsed ? expandLabel : collapseLabel;

  return (
    <Collapsed value={isCollapsed}>
      <TooltipProvider>
        <div
          className={cn(
            // Icons keep their place while it changes its width.
            "flex h-full shrink-0 flex-col overflow-hidden border-e border-border bg-background text-sm text-foreground transition-[width] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            isCollapsed ? "w-14.25" : "w-60",
            className,
          )}
        >
          <div className="flex h-14 shrink-0 items-center px-2.5">
            <div
              inert={isCollapsed}
              className={cn("min-w-0 flex-1 overflow-hidden whitespace-nowrap", fade, isCollapsed && "opacity-0")}
            >
              <div className="ps-2">{header}</div>
            </div>
            <Tooltip content={label} side="right">
              <button
                type="button"
                aria-label={label}
                onClick={() => {
                  setOwnCollapsed(!isCollapsed);
                  onCollapsedChange?.(!isCollapsed);
                }}
                className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors focus-visible:outline-hidden hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                <svg aria-hidden viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4.5 rtl:-scale-x-100">
                  <rect x="2" y="3" width="14" height="12" rx="2.75" />
                  <path d="M7 3v12" />
                  <path
                    d="m12.75 7-2 2 2 2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={cn(
                      "origin-[11.75px_9px] transition-[scale] duration-250 motion-reduce:transition-none",
                      isCollapsed && "-scale-x-100",
                    )}
                  />
                </svg>
              </button>
            </Tooltip>
          </div>
          <nav
            className={cn(scrollClassName, "flex min-h-0 flex-1 flex-col gap-4 overflow-x-hidden px-2.5 py-1 [scrollbar-width:none]")}
            {...props}
          >
            {children}
          </nav>
          {footer != null && (
            <div className="shrink-0 overflow-hidden border-t border-border p-2.5 whitespace-nowrap">{footer}</div>
          )}
        </div>
      </TooltipProvider>
    </Collapsed>
  );
}

/** Links that belong together, with an optional heading. */
export function SidebarGroup({ label, children }: { label?: string; children: ReactNode }) {
  const isCollapsed = useContext(Collapsed);
  return (
    <div role="group" aria-label={label} className="relative flex flex-col gap-0.5">
      {label && (
        <p
          aria-hidden
          className={cn("truncate px-2.25 pb-1 text-xs font-semibold text-muted-foreground", fade, isCollapsed && "opacity-0")}
        >
          {label}
        </p>
      )}
      {/* A short line takes the place of the heading. */}
      {label && (
        <span
          aria-hidden
          className={cn("absolute inset-x-2 top-2 h-px bg-border opacity-0", fade, isCollapsed && "opacity-100")}
        />
      )}
      {children}
    </div>
  );
}

export interface SidebarLinkProps {
  /** Each one needs its own, because it's all that shows when the sidebar is small. */
  icon: ReactNode;
  children: string;
  href?: string;
  /** Your router's link, like `render={<Link to="/inbox" />}`. Without it, it's an `<a>`. */
  render?: ReactElement;
  /** Whether people are on this page. */
  current?: boolean;
  /** A number or a word at the end, like how many are new. */
  badge?: ReactNode;
}

/** One link. When only its icon shows, its name is in a tooltip. */
export function SidebarLink({ icon, children, href, render, current = false, badge }: SidebarLinkProps) {
  const isCollapsed = useContext(Collapsed);

  const link = useRender({
    defaultTagName: "a",
    render,
    props: {
      href,
      "aria-current": current ? "page" : undefined,
      className: cn(
        "relative flex h-9 cursor-pointer items-center gap-3 rounded-lg px-2.25 font-medium whitespace-nowrap no-underline transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none",
        current
          ? "bg-accent text-accent-foreground forced-color-adjust-none forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]"
          : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
      ),
      children: (
        <>
          <span aria-hidden className="grid size-4.5 shrink-0 place-items-center *:[svg]:size-4.5">
            {icon}
          </span>
          <span className={cn("min-w-0 flex-1 truncate", fade, isCollapsed && "opacity-0")}>{children}</span>
          {badge != null && (
            <>
              <span className={cn("shrink-0 text-xs font-semibold tabular-nums", fade, isCollapsed && "opacity-0")}>
                {badge}
              </span>
              {/* Without room for the number, a dot says that there is one. */}
              <span
                aria-hidden
                className={cn(
                  "absolute start-6 top-1.5 size-2 rounded-full bg-primary opacity-0 ring-2 ring-background",
                  fade,
                  isCollapsed && "opacity-100",
                )}
              />
            </>
          )}
        </>
      ),
    },
  });

  return (
    <Tooltip
      disabled={!isCollapsed}
      side="right"
      delay={0}
      content={badge == null ? children : <>{children} ({badge})</>}
    >
      {link}
    </Tooltip>
  );
}
