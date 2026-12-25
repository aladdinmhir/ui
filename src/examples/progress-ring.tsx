"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ProgressRing } from "@/components/ui/progress-ring";

export default function ProgressRingExample() {
  const [done, setDone] = useState(3);

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-end gap-10">
        <ProgressRing label="Profile" value={(done / 4) * 100} />
        <ProgressRing label="Steps today" value={6400} max={10000} ringClassName="size-24">
          <span className="text-lg">6,400</span>
        </ProgressRing>
      </div>
      <Button variant="outline" size="sm" onClick={() => setDone(done < 4 ? done + 1 : 1)}>
        {done < 4 ? "Do the next step" : "Start over"}
      </Button>
    </div>
  );
}
