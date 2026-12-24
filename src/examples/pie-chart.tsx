import { PieChart } from "@/components/ui/pie-chart";

export default function PieChartExample() {
  return (
    <PieChart
      label="visitors this month"
      data={[
        { name: "Search", value: 5240 },
        { name: "Direct", value: 3120 },
        { name: "Social", value: 2250 },
        { name: "Newsletter", value: 1120 },
        { name: "Ads", value: 750 },
      ]}
    />
  );
}
