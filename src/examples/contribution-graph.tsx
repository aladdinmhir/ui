import { ContributionGraph } from "@/components/ui/contribution-graph";

export default function ContributionGraphExample() {
  return <ContributionGraph data={days} />;
}

// Made-up days until today. Yours come from your database, and you can leave out the empty ones.
const today = Math.floor(Date.now() / 864e5);
const days = Array.from({ length: 640 }, (_, i) => {
  const day = today - i;
  const isWeekend = day % 7 === 2 || day % 7 === 3;
  const luck = Math.abs(Math.sin(day) * 1e4) % 1;
  const mood = Math.sin(day / 19) / 4 + (isWeekend ? 0.35 : 0.75);
  return {
    date: new Date(day * 864e5).toISOString().slice(0, 10),
    count: Math.floor((luck * mood) ** 2 * 14),
  };
});
