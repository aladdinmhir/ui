import { Switch } from "@/components/ui/switch";

export default function SwitchExample() {
  return (
    <div className="flex flex-col gap-4">
      <Switch label="Show my name" defaultChecked />
      <Switch label="Let people message me" />
    </div>
  );
}
