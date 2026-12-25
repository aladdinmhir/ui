"use client";

import { useState } from "react";
import { SortableList } from "@/components/ui/sortable-list";

export default function SortableListExample() {
  const [stops, setStops] = useState([
    { id: "1", name: "Pick up the keys", time: "15 min" },
    { id: "2", name: "Buy flowers", time: "20 min" },
    { id: "3", name: "Water the garden", time: "40 min" },
    { id: "4", name: "Call the plumber", time: "10 min" },
  ]);

  return (
    <SortableList
      label="Things to do, the first one on top"
      items={stops}
      itemKey={({ id }) => id}
      itemLabel={({ name }) => name}
      renderItem={({ name, time }) => (
        <span className="flex justify-between gap-4">
          <span className="font-medium">{name}</span>
          <span className="text-muted-foreground">{time}</span>
        </span>
      )}
      onReorder={setStops}
      className="max-w-sm"
    />
  );
}
