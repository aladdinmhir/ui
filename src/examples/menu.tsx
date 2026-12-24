import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuSub, MenuTrigger } from "@/components/ui/menu";

export default function MenuExample() {
  return (
    <Menu>
      <MenuTrigger render={<Button variant="outline" />}>Actions</MenuTrigger>
      <MenuContent>
        <MenuItem shortcut="F2">Rename</MenuItem>
        <MenuItem>Duplicate</MenuItem>
        <MenuSub label="Move to">
          <MenuItem>Drafts</MenuItem>
          <MenuItem>Archive</MenuItem>
        </MenuSub>
        <MenuSeparator />
        <MenuItem variant="destructive" shortcut="Del">
          Delete
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
