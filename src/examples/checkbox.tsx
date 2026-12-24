import { CheckboxGroup } from "@/components/ui/checkbox";

export default function CheckboxExample() {
  return (
    <CheckboxGroup
      label="Email me about"
      name="emails"
      selectAll="Everything"
      defaultValue={["comments", "invites"]}
      options={[
        { value: "comments", label: "Comments on my work" },
        { value: "invites", label: "Invites to a team" },
        { value: "tips", label: "Tips and offers" },
      ]}
    />
  );
}
