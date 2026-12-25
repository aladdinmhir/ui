"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/ui/stepper";

const steps = [{ label: "Address" }, { label: "Delivery" }, { label: "Payment" }, { label: "Check" }];

export default function StepperExample() {
  const [step, setStep] = useState(2);
  const isDone = step > steps.length;

  return (
    <div className="flex w-2xl max-w-full flex-col items-center gap-8">
      <Stepper label="Your order" steps={steps} step={step} onStepChange={setStep} />
      <Button variant="outline" size="sm" onClick={() => setStep(isDone ? 1 : step + 1)}>
        {isDone ? "Start over" : "Next step"}
      </Button>
    </div>
  );
}
