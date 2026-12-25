import { MultiSelect } from "@/components/ui/multi-select";

const people = [
  { value: "mara", label: "Mara Lind", hint: "Design" },
  { value: "jonas", label: "Jonas Weber", hint: "Sales" },
  { value: "aiko", label: "Aiko Tanaka", hint: "Support" },
  { value: "luis", label: "Luis Ortega", hint: "Design" },
  { value: "noor", label: "Noor Haddad", hint: "Finance" },
  { value: "emma", label: "Emma Novak", hint: "Support" },
];

export default function MultiSelectExample() {
  return (
    <MultiSelect
      label="Who can see it"
      name="people"
      options={people}
      defaultValue={["mara", "aiko"]}
      placeholder="Pick people"
      className="w-80 max-w-full"
    />
  );
}
