import { Badge } from "@/components/ui/badge";

export default function BadgeExample() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Badge color="green">Paid</Badge>
      <Badge color="yellow">Waiting</Badge>
      <Badge color="red">Refused</Badge>
      <Badge variant="secondary">Draft</Badge>
      <Badge variant="outline" color="green" pulse>
        Live now
      </Badge>
    </div>
  );
}
