import { Tree } from "@/components/ui/tree";

export default function TreeExample() {
  return (
    <Tree
      label="Files"
      defaultExpanded={["house", "plans"]}
      defaultSelected="ground"
      className="w-72 max-w-full"
      items={[
        {
          id: "house",
          label: "House",
          hint: 4,
          children: [
            {
              id: "plans",
              label: "Plans",
              children: [
                { id: "ground", label: "Ground floor.pdf" },
                { id: "upper", label: "Upper floor.pdf" },
              ],
            },
            { id: "photos", label: "Photos", children: [] },
            { id: "costs", label: "Costs.xlsx" },
          ],
        },
        { id: "garden", label: "Garden", hint: 2, children: [{ id: "plants", label: "Plants.md" }, { id: "water", label: "Water.md" }] },
        { id: "readme", label: "Read me.txt" },
      ]}
    />
  );
}
