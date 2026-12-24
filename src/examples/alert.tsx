import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export default function AlertExample() {
  return (
    <Alert
      tone="warning"
      title="Your card expires soon"
      action={
        <Button size="sm" variant="secondary">
          Update card
        </Button>
      }
    >
      Add a new one before January 31 to keep your plan.
    </Alert>
  );
}
