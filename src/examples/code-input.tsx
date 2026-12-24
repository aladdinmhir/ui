"use client";

import { useState } from "react";
import { CodeInput } from "@/components/ui/code-input";

export default function CodeInputExample() {
  const [answer, setAnswer] = useState<"right" | "wrong">();

  return (
    <CodeInput
      label="Code from your email"
      description={answer === "right" ? "That’s the one. You’re in." : "This demo only knows 123456."}
      error={answer === "wrong" && "That’s not the code. Have another look."}
      onValueChange={() => setAnswer(undefined)}
      // Replace with your own check.
      onComplete={(code) => setAnswer(code === "123456" ? "right" : "wrong")}
    />
  );
}
