import { PhoneInput } from "@/components/ui/phone-input";

export default function PhoneInputExample() {
  return (
    <PhoneInput
      label="Phone number"
      description="Only for questions about your order."
      name="phone"
      defaultCountry="DE"
      placeholder="0170 1234567"
      className="w-80 max-w-full"
    />
  );
}
