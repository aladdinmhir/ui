"use client";

import { useSyncExternalStore } from "react";
import { cn } from "cn";

const isApple = () => /mac|iphone|ipad/i.test(navigator.platform);

/** The server can't know which keyboard someone has, so it starts with "Ctrl". */
const useApple = () => useSyncExternalStore(() => () => {}, isApple, () => false);

export interface KeysProps {
  /** The keys with a space in between, like "Mod K". "Mod" turns into ⌘ on a Mac and Ctrl elsewhere. */
  keys: string;
  className?: string;
}

/** A keyboard shortcut. Every key gets a little key cap in the color of the text around it. */
export function Keys({ keys, className }: KeysProps) {
  const apple = useApple();

  return (
    <span className={cn("inline-flex shrink-0 gap-1", className)}>
      {keys.split(" ").map((key, index) => (
        <kbd
          key={index}
          className="inline-grid h-5 min-w-5 place-items-center rounded-[0.3125rem] border border-current/20 bg-current/8 px-1 [font-family:inherit] text-[0.6875rem] leading-none font-semibold"
        >
          {key === "Mod" ? (apple ? "⌘" : "Ctrl") : key}
        </kbd>
      ))}
    </span>
  );
}
