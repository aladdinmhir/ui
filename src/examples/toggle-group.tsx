import { ToggleGroup } from "@/components/ui/toggle-group";

const Lines = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
    <path d={d} />
  </svg>
);

export default function ToggleGroupExample() {
  return (
    <div className="flex flex-col items-center gap-6">
      <ToggleGroup
        aria-label="Time"
        defaultValue="week"
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
        ]}
      />
      <ToggleGroup
        aria-label="Text"
        defaultValue="left"
        options={[
          { value: "left", label: "Left", icon: <Lines d="M2.5 4h11M2.5 8h6M2.5 12h9" /> },
          { value: "center", label: "Center", icon: <Lines d="M2.5 4h11M5 8h6M3.5 12h9" /> },
          { value: "right", label: "Right", icon: <Lines d="M2.5 4h11M7.5 8h6M4.5 12h9" /> },
        ]}
      />
    </div>
  );
}
