import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function EmptyStateExample() {
  return (
    <EmptyState
      icon={
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 2.75h7l3.25 3.25v11.25H5zM8 9h4.5M8 12.25h4.5" />
        </svg>
      }
      title="No invoices yet"
      description="Once you send your first one, you’ll see here who paid and who didn’t."
      className="w-md max-w-full"
    >
      <Button>New invoice</Button>
      <Button variant="ghost">Import some</Button>
    </EmptyState>
  );
}
