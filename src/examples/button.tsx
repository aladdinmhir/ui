"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function ButtonExample() {
  const [saving, setSaving] = useState(false);

  function save() {
    setSaving(true);
    // Replace with your own request.
    setTimeout(() => setSaving(false), 1500);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button loading={saving} onClick={save}>
        Save changes
      </Button>
      <Button variant="secondary">Cancel</Button>
    </div>
  );
}
