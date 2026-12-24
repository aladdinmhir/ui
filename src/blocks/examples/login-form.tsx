"use client";

import { LoginForm } from "@/components/login-form";

export default function Example() {
  return (
    <LoginForm
      signupHref="/sign-up"
      resetHref="/forgot-password"
      onSubmit={async (values) => {
        const answer = await fetch("/api/login", { method: "POST", body: JSON.stringify(values) });
        if (answer.status === 401) {
          return { password: "That email and password don’t match. Try again." };
        }
        if (!answer.ok) throw new Error("The server didn’t answer.");
        location.assign("/dashboard");
      }}
      onProvider={async (provider) => location.assign(`/api/login/${provider}`)}
    />
  );
}
