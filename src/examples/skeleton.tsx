"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton, SkeletonArea, SkeletonText } from "@/components/ui/skeleton";

export default function SkeletonExample() {
  const [loading, setLoading] = useState(true);

  return (
    <div className="flex w-80 max-w-full flex-col items-start gap-6 text-sm">
      <SkeletonArea loading={loading} className="flex h-28 w-full gap-4">
        <Skeleton loading={loading} className="h-fit rounded-full">
          <Avatar name="Aiko Tanaka" />
        </Skeleton>
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton loading={loading}>
            <p className="font-semibold">Aiko Tanaka</p>
          </Skeleton>
          {loading ? (
            <SkeletonText />
          ) : (
            <p className="text-pretty text-muted-foreground">
              The keys are with the neighbor on the left. The garden door sticks a little, so push it gently.
            </p>
          )}
        </div>
      </SkeletonArea>
      <Button variant="outline" size="sm" onClick={() => setLoading(!loading)}>
        {loading ? "Show the message" : "Load it again"}
      </Button>
    </div>
  );
}
