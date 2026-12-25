"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Table } from "@/components/ui/table";
import { ActionBar } from "@/components/ui/action-bar";

const files = [
  { name: "Contract.pdf", size: "240 KB" },
  { name: "Floor plan.png", size: "1.8 MB" },
  { name: "Notes.txt", size: "4 KB" },
  { name: "Offer.docx", size: "96 KB" },
];

export default function ActionBarExample() {
  const [selected, setSelected] = useState(["Floor plan.png"]);

  return (
    <div className="w-lg max-w-full">
      <Table
        label="Files"
        rows={files}
        rowKey={({ name }) => name}
        rowLabel={({ name }) => name}
        selected={selected}
        onSelectedChange={setSelected}
        columns={[
          { key: "name", header: "Name" },
          { key: "size", header: "Size", align: "right" },
        ]}
      />
      <ActionBar count={selected.length} onClear={() => setSelected([])}>
        <Button variant="ghost" size="sm">Move</Button>
        <Button variant="ghost" size="sm">Share</Button>
        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">Delete</Button>
      </ActionBar>
    </div>
  );
}
