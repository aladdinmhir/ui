"use client";

import type { ReactElement, ReactNode } from "react";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "cn";

export interface CardProps {
  title?: ReactNode;
  /** A line or two under the title. */
  description?: ReactNode;
  /** A picture on top, from edge to edge. */
  media?: ReactNode;
  /** Something small next to the title, like a `Badge` or a menu. */
  action?: ReactNode;
  /** The last row. In a row of cards, all of them line up. */
  footer?: ReactNode;
  /** Makes the whole card go to another page. Buttons inside it still work. */
  href?: string;
  /** Your router's link, like `render={<Link to="/projects/7" />}`. */
  render?: ReactElement;
  /** The level of the title, so that it fits the headings around it. */
  titleAs?: "h2" | "h3" | "h4";
  className?: string;
  children?: ReactNode;
}

/** A box for one thing, like a project or a product. */
export function Card({
  title,
  description,
  media,
  action,
  footer,
  href,
  render,
  titleAs: Title = "h3",
  className,
  children,
}: CardProps) {
  const isLink = Boolean(href ?? render);
  // The link lies over the whole card, so anything else people can press has to be above it.
  const above = isLink && "[&_:is(a,button)]:relative [&_:is(a,button)]:z-1";

  return (
    <div
      className={cn(
        "relative flex w-full flex-col overflow-hidden rounded-xl border border-border bg-card text-sm text-card-foreground",
        isLink &&
          "transition-[border-color,box-shadow] duration-200 hover:border-foreground/25 hover:shadow-md has-[[data-card-link]:focus-visible]:outline-hidden has-[[data-card-link]:focus-visible]:ring-2 has-[[data-card-link]:focus-visible]:ring-ring has-[[data-card-link]:focus-visible]:ring-offset-2 has-[[data-card-link]:focus-visible]:ring-offset-background motion-reduce:transition-none",
        className,
      )}
    >
      {media != null && (
        <div className="overflow-hidden border-b border-border bg-muted [&>*]:block [&>*]:w-full">{media}</div>
      )}
      <div className="flex flex-1 flex-col gap-4 p-5">
        {(title ?? description ?? action) != null && (
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 flex-col gap-1">
              {title != null && (
                <Title className="text-base leading-snug font-bold tracking-tight text-pretty">
                  {isLink ? (
                    <CardLink href={href} render={render}>
                      {title}
                    </CardLink>
                  ) : (
                    title
                  )}
                </Title>
              )}
              {description != null && <p className="text-pretty text-muted-foreground">{description}</p>}
            </div>
            {action != null && <div className={cn("shrink-0", above)}>{action}</div>}
          </div>
        )}
        {children != null && <div className={cn(above)}>{children}</div>}
        {footer != null && (
          <div className={cn("mt-auto flex flex-wrap items-center gap-2 text-muted-foreground", above)}>{footer}</div>
        )}
      </div>
    </div>
  );
}

function CardLink({ href, render = <a />, children }: Pick<CardProps, "href" | "render" | "children">) {
  return useRender({
    render,
    props: {
      ...(href && { href }),
      "data-card-link": "",
      className: "text-inherit no-underline outline-none after:absolute after:inset-0",
      children,
    } as Record<string, unknown>,
  });
}
