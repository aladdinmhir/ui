import { CopyButton, CopyField } from "@/components/ui/copy-button";

export default function CopyButtonExample() {
  return (
    <div className="flex w-80 max-w-full flex-col items-start gap-6">
      <CopyField
        label="Invite link"
        description="Anyone with this link can join."
        value="https://example.com/join/k7m2-9xqa"
      />
      <CopyButton value="SUMMER-20">Copy the code</CopyButton>
    </div>
  );
}
