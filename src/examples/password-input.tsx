import { PasswordInput } from "@/components/ui/password-input";

export default function PasswordInputExample() {
  return (
    <PasswordInput
      label="New password"
      description="At least 8 characters. A short sentence works well."
      name="password"
      autoComplete="new-password"
      minLength={8}
    />
  );
}
