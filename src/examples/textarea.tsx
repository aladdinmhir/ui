import { Textarea } from "@/components/ui/textarea";

export default function TextareaExample() {
  return (
    <Textarea
      label="Message"
      description="It grows while you write."
      name="message"
      placeholder="How can we help?"
    />
  );
}
