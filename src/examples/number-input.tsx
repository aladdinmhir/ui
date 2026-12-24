import { NumberInput } from "@/components/ui/number-input";

export default function NumberInputExample() {
  return (
    <NumberInput
      label="Guests"
      description="Children count too. We have room for 12."
      name="guests"
      defaultValue={2}
      min={1}
      max={12}
    />
  );
}
