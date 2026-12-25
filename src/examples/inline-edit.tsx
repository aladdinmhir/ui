"use client";

import { useState } from "react";
import { InlineEdit } from "@/components/ui/inline-edit";

export default function InlineEditExample() {
  const [name, setName] = useState("Summer campaign");
  const [note, setNote] = useState("");

  return (
    <div className="flex w-80 max-w-full flex-col items-start gap-1">
      <InlineEdit
        label="Project name"
        value={name}
        onSave={setName}
        validate={(text) => (text ? undefined : "It needs a name.")}
        className="text-xl font-bold tracking-tight"
      />
      <InlineEdit label="Note" value={note} onSave={setNote} placeholder="Add a note" className="text-sm" />
    </div>
  );
}
