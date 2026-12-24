import { RadioGroup } from "@/components/ui/radio-group";

export default function RadioGroupExample() {
  return (
    <RadioGroup
      label="Delivery"
      name="delivery"
      variant="cards"
      defaultValue="standard"
      options={[
        { value: "standard", label: "Standard", description: "In three working days", hint: "Free" },
        { value: "fast", label: "Fast", description: "Tomorrow before noon", hint: "€6" },
      ]}
    />
  );
}
