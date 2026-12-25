"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { HoldButton } from "@/components/ui/hold-button";

export default function HoldButtonExample() {
  const [isDeleted, setIsDeleted] = useState(false);

  return (
    <div className="flex flex-col items-center gap-4 text-sm">
      <p role="status" className="text-muted-foreground">
        {isDeleted ? "The project is gone." : "This deletes the project and its 24 files."}
      </p>
      {isDeleted ? (
        <Button variant="outline" onClick={() => setIsDeleted(false)}>Bring it back</Button>
      ) : (
        <HoldButton onConfirm={() => setIsDeleted(true)}>Hold to delete</HoldButton>
      )}
    </div>
  );
}
