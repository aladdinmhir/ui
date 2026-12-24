import { Slider } from "@/components/ui/slider";

export default function SliderExample() {
  return (
    <Slider
      label="Price per night"
      name="price"
      defaultValue={[80, 220]}
      max={300}
      step={10}
      format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
    />
  );
}
