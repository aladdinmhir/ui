"use client";

import { Button } from "@/components/ui/button";
import { toast, Toaster } from "@/components/ui/toast";

export default function ToastExample() {
  return (
    <>
      <Button
        variant="outline"
        onClick={() =>
          toast({
            title: "Message archived",
            action: { label: "Undo", onClick: () => toast("It’s back in your inbox") },
          })
        }
      >
        Archive message
      </Button>
      {/* Goes into your app once, for example in its layout. */}
      <Toaster />
    </>
  );
}
