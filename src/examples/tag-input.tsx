"use client";

import { TagInput } from "@/components/ui/tag-input";

export default function TagInputExample() {
  return (
    <TagInput
      label="Tags"
      description="Press Enter or write a comma after each one."
      name="tags"
      defaultValue={["garden", "summer"]}
      suggestions={["balcony", "flowers", "garden", "herbs", "kitchen", "summer", "vegetables", "winter"]}
      validate={(tag) => (tag.length > 20 ? "Keep it under 20 letters." : undefined)}
      className="w-80 max-w-full"
    />
  );
}
