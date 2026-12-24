"use client";

import type { ReactElement, ReactNode } from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { cn } from "cn";
import { Keys } from "@/components/ui/keys";
import { scrollClassName } from "@/components/ui/scroll";

const itemClassName =
  "flex min-h-9 cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm no-underline outline-none select-none data-disabled:cursor-not-allowed data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:outline-hidden data-highlighted:-outline-offset-2 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

const popupClassName = cn(
  scrollClassName,
  "max-h-(--available-height) min-w-48 origin-(--transform-origin) scroll-py-1 overscroll-contain rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg outline-none",
  "transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none",
);

/** Holds the open state. Works on its own, or pass `open` and `onOpenChange`. */
export const Menu = MenuPrimitive.Root;

/** Opens the menu. `<MenuTrigger render={<Button />}>Actions</MenuTrigger>` */
export const MenuTrigger = MenuPrimitive.Trigger;

export type MenuContentProps = Omit<MenuPrimitive.Popup.Props, "className" | "render"> &
  Pick<MenuPrimitive.Positioner.Props, "side" | "align"> & { className?: string };

/** The list that opens. */
export function MenuContent({ side = "bottom", align = "start", className, ...props }: MenuContentProps) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={6}
        collisionPadding={8}
        className="z-50 outline-none"
      >
        <MenuPrimitive.Popup className={cn(popupClassName, className)} {...props} />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

interface ItemProps {
  children: ReactNode;
  /** A small picture in front of the text. */
  icon?: ReactNode;
  /** The keys that do the same, like "Mod D". Your app still has to listen for them. */
  shortcut?: string;
  className?: string;
}

function ItemContent({ icon, shortcut, children }: ItemProps) {
  return (
    <>
      {icon}
      <span className="min-w-0 flex-1">{children}</span>
      {shortcut && <Keys keys={shortcut} className="ml-4 opacity-65" />}
    </>
  );
}

export type MenuItemProps = ItemProps &
  Pick<MenuPrimitive.Item.Props, "onClick" | "disabled" | "closeOnClick"> & {
    /** `destructive` for deleting. Put it last, after a separator. */
    variant?: "default" | "destructive";
  };

/** Runs something. */
export function MenuItem({ icon, shortcut, variant = "default", className, children, ...props }: MenuItemProps) {
  return (
    <MenuPrimitive.Item
      className={cn(
        itemClassName,
        variant === "destructive" &&
          "text-destructive data-highlighted:bg-destructive data-highlighted:text-white dark:data-highlighted:bg-destructive/15 dark:data-highlighted:text-destructive",
        className,
      )}
      {...props}
    >
      <ItemContent icon={icon} shortcut={shortcut}>
        {children}
      </ItemContent>
    </MenuPrimitive.Item>
  );
}

export type MenuLinkProps = ItemProps & {
  href?: string;
  /** Your router's link, like `render={<Link to="/team" />}`. */
  render?: ReactElement;
};

/** Goes to another page. */
export function MenuLink({ icon, shortcut, className, children, ...props }: MenuLinkProps) {
  return (
    <MenuPrimitive.LinkItem closeOnClick className={cn(itemClassName, className)} {...props}>
      <ItemContent icon={icon} shortcut={shortcut}>
        {children}
      </ItemContent>
    </MenuPrimitive.LinkItem>
  );
}

/** Items that belong together, with an optional heading. */
export function MenuGroup({ label, children }: { label?: ReactNode; children: ReactNode }) {
  return (
    <MenuPrimitive.Group>
      {label != null && <GroupLabel>{label}</GroupLabel>}
      {children}
    </MenuPrimitive.Group>
  );
}

function GroupLabel({ children }: { children: ReactNode }) {
  return (
    <MenuPrimitive.GroupLabel className="px-2.5 pt-2 pb-1 text-xs font-semibold text-muted-foreground">
      {children}
    </MenuPrimitive.GroupLabel>
  );
}

/** A thin line between items. */
export function MenuSeparator() {
  return <MenuPrimitive.Separator className="mx-1.5 my-1 h-px bg-border" />;
}

const mark = (
  <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-4">
    <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export type MenuCheckboxItemProps = ItemProps &
  Pick<MenuPrimitive.CheckboxItem.Props, "disabled" | "closeOnClick"> & {
    /** Whether it's on. Keep this in your app, because a closed menu remembers nothing. */
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
  };

/** Turns something on or off. The menu stays open. */
export function MenuCheckboxItem({ icon, shortcut, className, children, ...props }: MenuCheckboxItemProps) {
  return (
    <MenuPrimitive.CheckboxItem className={cn(itemClassName, className)} {...props}>
      <ItemContent icon={icon} shortcut={shortcut}>
        {children}
      </ItemContent>
      <span className="size-4 shrink-0">
        <MenuPrimitive.CheckboxItemIndicator>{mark}</MenuPrimitive.CheckboxItemIndicator>
      </span>
    </MenuPrimitive.CheckboxItem>
  );
}

export interface MenuRadioGroupProps<Value extends string> {
  label?: ReactNode;
  options: readonly { value: Value; label: ReactNode; icon?: ReactNode; disabled?: boolean }[];
  /** The picked one. Keep this in your app, because a closed menu remembers nothing. */
  value: NoInfer<Value>;
  onValueChange: (value: Value) => void;
}

/** Picks one of a few. The menu stays open. */
export function MenuRadioGroup<const Value extends string>({
  label,
  options,
  onValueChange,
  ...props
}: MenuRadioGroupProps<Value>) {
  return (
    <MenuPrimitive.RadioGroup onValueChange={(value: Value) => onValueChange(value)} {...props}>
      {label != null && <GroupLabel>{label}</GroupLabel>}
      {options.map((option) => (
        <MenuPrimitive.RadioItem
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          className={itemClassName}
        >
          <ItemContent icon={option.icon}>{option.label}</ItemContent>
          <span className="size-4 shrink-0">
            <MenuPrimitive.RadioItemIndicator>{mark}</MenuPrimitive.RadioItemIndicator>
          </span>
        </MenuPrimitive.RadioItem>
      ))}
    </MenuPrimitive.RadioGroup>
  );
}

export interface MenuSubProps {
  /** The item that opens the second menu. */
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  children: ReactNode;
}

/** A menu inside the menu. One level is enough. */
export function MenuSub({ label, icon, disabled, children }: MenuSubProps) {
  return (
    <MenuPrimitive.SubmenuRoot>
      <MenuPrimitive.SubmenuTrigger
        disabled={disabled}
        className={cn(itemClassName, "data-popup-open:bg-accent data-popup-open:text-accent-foreground")}
      >
        <ItemContent icon={icon}>{label}</ItemContent>
        <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-4 text-muted-foreground rtl:rotate-180">
          <path d="m6 4 4 4-4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </MenuPrimitive.SubmenuTrigger>
      <MenuPrimitive.Portal>
        <MenuPrimitive.Positioner sideOffset={2} alignOffset={-5} collisionPadding={8} className="z-50 outline-none">
          <MenuPrimitive.Popup className={popupClassName}>{children}</MenuPrimitive.Popup>
        </MenuPrimitive.Positioner>
      </MenuPrimitive.Portal>
    </MenuPrimitive.SubmenuRoot>
  );
}
