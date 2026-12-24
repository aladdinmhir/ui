"use client";

import { DatePicker } from "@/components/ui/date-picker";

export default function DatePickerExample() {
  return (
    <DatePicker
      label="Pick-up day"
      description="We’re closed on Sundays."
      name="pickUp"
      isDayOff={(day) => day.getDay() === 0}
    />
  );
}
