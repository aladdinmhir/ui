"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { cn } from "cn";
import { Keys } from "@/components/ui/keys";
import { scrollClassName } from "@/components/ui/scroll";
import { search, type Findable } from "@/components/ui/search";

export interface Command extends Findable {
  /** A small picture in front of the text. */
  icon?: ReactNode;
  /** The keys that do the same, like "Mod N". Your app still has to listen for them. */
  shortcut?: string;
  /** Runs when it's picked. The window closes by itself. */
  onSelect?: () => void;
  /** Goes to another page. */
  href?: string;
  /** Your router's link, like `render: <Link to="/team" />`. */
  render?: ReactElement;
}

export interface CommandGroup {
  /** The heading above them. */
  label?: string;
  commands: readonly Command[];
}

export interface CommandMenuProps {
  groups: readonly CommandGroup[];
  /** A button that opens it as well, for people who don't know the keys. */
  trigger?: ReactElement;
  /** The key that opens it together with Ctrl, or with ⌘ on a Mac. `null` for none. */
  hotkey?: string | null;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Shown in the search field, and its name for screen readers. */
  label?: string;
  /** Shown when the search finds nothing. */
  emptyText?: ReactNode;
  closeLabel?: string;
}

/** A search for everything your app can do. It opens with Ctrl K. */
export function CommandMenu({
  groups,
  trigger,
  hotkey = "k",
  open,
  onOpenChange,
  label = "What do you want to do?",
  emptyText = "Nothing found. Try another word.",
  closeLabel = "Close",
}: CommandMenuProps) {
  const [ownOpen, setOwnOpen] = useState(false);
  const isOpen = open ?? ownOpen;

  function change(next: boolean) {
    setOwnOpen(next);
    onOpenChange?.(next);
  }

  useEffect(() => {
    if (!hotkey) return;
    const listen = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey) return;
      // Russian or Greek keyboards type other letters, so there it's the key in the same place.
      const isOther = event.code.startsWith("Key") && !/^[a-z]$/i.test(event.key);
      const key = isOther ? event.code.slice(3) : event.key;
      if (key.toLowerCase() !== hotkey.toLowerCase()) return;
      event.preventDefault();
      change(!isOpen);
    };
    addEventListener("keydown", listen);
    return () => removeEventListener("keydown", listen);
  });

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={change}>
      {trigger && <DialogPrimitive.Trigger render={trigger} />}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none supports-[-webkit-touch-callout:none]:absolute dark:bg-black/60" />
        <DialogPrimitive.Viewport className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:pt-[14vh]">
          <DialogPrimitive.Popup
            aria-label={label}
            className="flex max-h-[min(26rem,100%)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-xl outline-none transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none"
          >
            <Search
              groups={groups}
              label={label}
              emptyText={emptyText}
              closeLabel={closeLabel}
              onDone={() => change(false)}
            />
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

interface SearchProps extends Required<Pick<CommandMenuProps, "groups" | "label" | "emptyText" | "closeLabel">> {
  onDone: () => void;
}

/** Lives inside the window, so every visit starts with an empty search. */
function Search({ groups, label, emptyText, closeLabel, onDone }: SearchProps) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<Command>();
  const list = useRef<HTMLDivElement>(null);
  const highlight = useRef<HTMLSpanElement>(null);

  // Something can be in two groups, like "Recent" and its own. The search finds it once.
  const all = [...new Set(groups.flatMap(({ commands }) => commands))];
  // The best matches come first, so while someone searches the groups are gone.
  const found = query.trim()
    ? [{ label: undefined, items: [...search(all, query)] }]
    : groups.map(({ label, commands }) => ({ label, items: [...commands] }));
  const shown = found.filter(({ items }) => items.length > 0);

  // Slides the gray field to the command that Enter would run.
  useLayoutEffect(() => {
    const item = list.current?.querySelector<HTMLElement>("[data-highlighted]");
    if (!item || !highlight.current) return;
    highlight.current.style.translate = `0 ${item.offsetTop}px`;
    highlight.current.style.height = `${item.offsetHeight}px`;
  });

  return (
    <AutocompletePrimitive.Root
      inline
      open
      items={shown}
      filter={null}
      value={query}
      onValueChange={(value, { reason }) => reason !== "item-press" && setQuery(value)}
      onItemHighlighted={setActive}
      autoHighlight="always"
      keepHighlight
    >
      <div className="relative shrink-0 border-b border-border">
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          fill="none"
          className="pointer-events-none absolute top-1/2 left-4.5 size-4.5 -translate-y-1/2 text-muted-foreground"
        >
          <path d="m10.5 10.5 3 3M12 7A5 5 0 1 1 2 7a5 5 0 0 1 10 0Z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
        <AutocompletePrimitive.Input
          aria-label={label}
          placeholder={label}
          className="h-14 w-full bg-transparent pr-16 pl-12.5 text-base outline-none placeholder:text-muted-foreground"
        />
        {/* A button and not only a hint, because phones have no Esc key. */}
        <DialogPrimitive.Close
          aria-label={closeLabel}
          className="absolute top-1/2 right-3 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors focus-visible:outline-hidden hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
        >
          <Keys keys="Esc" className="max-sm:hidden" />
          <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-4 sm:hidden">
            <path d="m4 4 8 8m0-8-8 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </DialogPrimitive.Close>
      </div>
      <AutocompletePrimitive.Empty className="px-5 py-8 text-center text-sm text-pretty text-muted-foreground empty:hidden">
        {emptyText}
      </AutocompletePrimitive.Empty>
      <AutocompletePrimitive.List
        ref={list}
        className={cn(scrollClassName, "relative isolate min-h-0 scroll-py-2 overscroll-contain p-2 empty:hidden")}
      >
        {shown.map(({ label, items }, index) => (
          <AutocompletePrimitive.Group key={label ?? index} items={items} className="not-first:mt-2">
            {label != null && (
              <AutocompletePrimitive.GroupLabel className="px-3 pt-2 pb-1 text-xs font-semibold text-muted-foreground">
                {label}
              </AutocompletePrimitive.GroupLabel>
            )}
            {items.map((command) => (
              <AutocompletePrimitive.Item
                key={all.indexOf(command)}
                value={command}
                render={command.render ?? (command.href ? <a href={command.href} /> : undefined)}
                // The arrow keys come here. The Tab key would stop at the links only.
                tabIndex={-1}
                onClick={() => {
                  onDone();
                  command.onSelect?.();
                }}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-inherit no-underline outline-none select-none sm:min-h-10 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
              >
                {command.icon}
                <span className="min-w-0 flex-1 truncate">{command.label}</span>
                {command.shortcut && <Keys keys={command.shortcut} className="opacity-65" />}
              </AutocompletePrimitive.Item>
            ))}
          </AutocompletePrimitive.Group>
        ))}
        {active && shown.length > 0 && (
          <span
            ref={highlight}
            aria-hidden
            className="absolute inset-x-2 top-0 -z-1 rounded-lg bg-accent outline-hidden -outline-offset-2 transition-[translate,height] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          />
        )}
      </AutocompletePrimitive.List>
    </AutocompletePrimitive.Root>
  );
}
