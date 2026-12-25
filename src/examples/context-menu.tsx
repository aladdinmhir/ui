import { MenuItem, MenuSeparator } from "@/components/ui/menu";
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from "@/components/ui/context-menu";

export default function ContextMenuExample() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="grid h-40 w-80 max-w-full place-items-center rounded-xl border border-dashed border-input/70 px-6 text-center text-sm text-muted-foreground">
        <span>
          <span className="pointer-coarse:hidden">Right-click anywhere in here</span>
          <span className="pointer-fine:hidden">Hold your finger on this box</span>
        </span>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <MenuItem shortcut="Mod C">Copy</MenuItem>
        <MenuItem shortcut="Mod V">Paste</MenuItem>
        <MenuItem>Rename</MenuItem>
        <MenuSeparator />
        <MenuItem variant="destructive" shortcut="Del">Delete</MenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
