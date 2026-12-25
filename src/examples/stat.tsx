import { Card } from "@/components/ui/card";
import { Stat } from "@/components/ui/stat";

const euros = { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const;
const monthName = new Intl.DateTimeFormat("en", { month: "long" });
const history = (values: number[]) =>
  values.map((value, month) => ({ label: monthName.format(new Date(2026, month)), value }));

export default function StatExample() {
  return (
    <div className="grid w-2xl max-w-full gap-4 sm:grid-cols-2">
      <Card>
        <Stat
          label="Sales"
          value={48250}
          format={euros}
          change={0.124}
          changeText="since November"
          history={history([31200, 29800, 33400, 35100, 34600, 38900, 37200, 36400, 40100, 41800, 42926, 48250])}
        />
      </Card>
      <Card>
        <Stat
          label="Returns"
          value={62}
          change={-0.088}
          changeText="since November"
          goodWhen="down"
          history={history([91, 88, 95, 84, 86, 79, 81, 74, 77, 70, 68, 62])}
        />
      </Card>
    </div>
  );
}
