import { ColorPicker } from "@/components/ui/color-picker";

export default function ColorPickerExample() {
  return (
    <ColorPicker
      label="Color of the label"
      name="color"
      defaultValue="#1f5eff"
      presets={[
        { label: "Blue", value: "#1f5eff" },
        { label: "Green", value: "#0a7d33" },
        { label: "Yellow", value: "#ffc800" },
        { label: "Red", value: "#d92d20" },
        { label: "Purple", value: "#7a3ff2" },
        { label: "Black", value: "#0e0e0e" },
      ]}
      className="w-64 max-w-full"
    />
  );
}
