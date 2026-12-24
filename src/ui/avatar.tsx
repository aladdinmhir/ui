"use client";

import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar";
import { cn } from "cn";

export interface AvatarProps {
  /** Whose picture it is. Their initials show until there is one, or when it can't load. */
  name: string;
  image?: string;
  className?: string;
}

/** Someone's picture. Write their name next to it, because the picture has no text of its own. */
export function Avatar({ name, image, className }: AvatarProps) {
  const initials = name.trim().split(/\s+/).map(([first]) => first);

  return (
    <AvatarPrimitive.Root
      className={cn(
        "grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-sm font-bold text-foreground select-none forced-colors:border",
        className,
      )}
    >
      <AvatarPrimitive.Image src={image} alt="" className="size-full object-cover" />
      <AvatarPrimitive.Fallback aria-hidden>
        {initials[0]}
        {initials.length > 1 && initials.at(-1)}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
