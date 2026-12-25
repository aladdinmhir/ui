import { TimePicker } from "@/components/ui/time-picker";

export default function TimePickerExample() {
  return (
    <TimePicker
      label="Pick-up time"
      description="We’re open from 8 to 6."
      name="time"
      min="08:00"
      max="18:00"
      step={15}
      defaultValue="09:30"
      className="w-56 max-w-full"
    />
  );
}
