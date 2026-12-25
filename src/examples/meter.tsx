import { Meter } from "@/components/ui/meter";

const gigabytes = { style: "unit", unit: "gigabyte" } as const;

export default function MeterExample() {
  return (
    <div className="flex w-md max-w-full flex-col gap-8">
      <Meter
        label="Storage"
        max={100}
        format={gigabytes}
        value={[
          { label: "Photos", value: 38 },
          { label: "Files", value: 17 },
          { label: "Backups", value: 9 },
        ]}
      />
      <Meter
        label="Seats"
        max={10}
        value={10}
        warning="All seats are taken. Add one before you invite more people."
      />
    </div>
  );
}
