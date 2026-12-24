import { Select } from "@/components/ui/select";

export default function SelectExample() {
  return (
    <Select
      label="Role"
      description="You can change this later."
      name="role"
      placeholder="Choose a role"
      options={[
        { value: "viewer", label: "Viewer" },
        { value: "editor", label: "Editor" },
        { value: "admin", label: "Admin" },
        { value: "owner", label: "Owner", disabled: true },
      ]}
    />
  );
}
