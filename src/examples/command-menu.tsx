"use client";

import { Button } from "@/components/ui/button";
import { CommandMenu } from "@/components/ui/command-menu";
import { Keys } from "@/components/ui/keys";

export default function CommandMenuExample() {
  return (
    <CommandMenu
      trigger={
        <Button variant="outline">
          Find anything
          <Keys keys="Mod K" />
        </Button>
      }
      // Replace the empty functions with your own actions.
      groups={[
        {
          label: "Create",
          commands: [
            { label: "New project", keywords: "add start", onSelect: () => {} },
            { label: "New note", keywords: "add write text", onSelect: () => {} },
            { label: "Invite someone", keywords: "add team member share", onSelect: () => {} },
          ],
        },
        {
          label: "Go to",
          commands: [
            { label: "Settings", keywords: "preferences account", href: "#settings" },
            { label: "Invoices", keywords: "billing payment money", href: "#invoices" },
            { label: "Help", keywords: "support docs question", href: "#help" },
          ],
        },
      ]}
    />
  );
}
