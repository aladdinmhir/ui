"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";

export default function InputExample() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  return (
    <Input
      label="Work email"
      description="We only use this to send receipts."
      type="email"
      name="email"
      autoComplete="email"
      placeholder="you@company.com"
      value={email}
      onChange={(event) => {
        setEmail(event.target.value);
        setError("");
      }}
      onBlur={() => {
        if (email && !email.includes("@")) setError("Enter an email address with an @.");
      }}
      error={error}
    />
  );
}
