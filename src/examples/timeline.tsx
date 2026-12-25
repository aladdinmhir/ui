import { Timeline, TimelineItem } from "@/components/ui/timeline";

export default function TimelineExample() {
  return (
    <Timeline aria-label="Where your parcel is" className="max-w-sm">
      <TimelineItem title="Packed" time="Mon, 16:20" dateTime="2026-12-21T16:20" />
      <TimelineItem title="On the way" time="Tue, 08:05" dateTime="2026-12-22T08:05">
        It left our storage in Leipzig.
      </TimelineItem>
      <TimelineItem title="In your city" time="Today, 07:40" dateTime="2026-12-24T07:40" state="current">
        The driver has 14 stops before yours.
      </TimelineItem>
      <TimelineItem title="At your door" time="Around noon" state="upcoming" />
    </Timeline>
  );
}
