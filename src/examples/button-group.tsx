import { Button } from "@/components/ui/button";
import { MenuItem } from "@/components/ui/menu";
import { ButtonGroup, SplitButton } from "@/components/ui/button-group";

export default function ButtonGroupExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <ButtonGroup aria-label="Invoice">
        <Button variant="outline">Copy</Button>
        <Button variant="outline">Print</Button>
        <Button variant="outline">Share</Button>
      </ButtonGroup>
      <SplitButton
        menu={
          <>
            <MenuItem>Send tomorrow at 9:00</MenuItem>
            <MenuItem>Save as a draft</MenuItem>
          </>
        }
      >
        Send now
      </SplitButton>
    </div>
  );
}
