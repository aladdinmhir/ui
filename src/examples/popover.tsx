"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export default function PopoverExample() {
  const [copied, setCopied] = useState(false);
  const link = "https://example.com/atlas";

  return (
    <Popover onOpenChange={() => setCopied(false)}>
      <PopoverTrigger render={<Button variant="outline" />}>Share</PopoverTrigger>
      <PopoverContent title="Share Atlas" description="Anyone with the link can look, but not change it.">
        <div className="flex gap-2">
          <Input aria-label="Link" value={link} readOnly />
          <Button
            onClick={async () => {
              await navigator.clipboard.writeText(link);
              setCopied(true);
            }}
          >
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
