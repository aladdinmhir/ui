"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export default function ProgressExample() {
  const [sent, setSent] = useState(40);

  // Replace with how far your own upload is.
  useEffect(() => {
    if (sent >= 100) return;
    const timer = setTimeout(() => setSent(sent + 12), 700);
    return () => clearTimeout(timer);
  }, [sent]);

  return (
    <div className="flex w-full flex-col items-start gap-5">
      <Progress label="Uploading 3 photos" value={sent} />
      <Button size="sm" variant="secondary" onClick={() => setSent(0)}>
        Start again
      </Button>
    </div>
  );
}
