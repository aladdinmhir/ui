"use client";

import { SignupForm } from "@/components/signup-form";

export default function Example() {
  return (
    <SignupForm
      loginHref="/login"
      termsHref="/terms"
      privacyHref="/privacy"
      onSubmit={async (values) => {
        const answer = await fetch("/api/sign-up", { method: "POST", body: JSON.stringify(values) });
        if (answer.status === 409) {
          return { email: "That email already has an account. Sign in instead." };
        }
        if (!answer.ok) throw new Error("The server didn’t answer.");
        location.assign("/welcome");
      }}
      onProvider={async (provider) => location.assign(`/api/login/${provider}`)}
    />
  );
}
