"use client";

import { useState } from "react";
import { cn } from "cn";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { AuthCard, fieldClassName, linkClassName, type AuthCardProps } from "./auth-card";
import { EmailInput } from "./email-input";

/** The shortest password you accept. Your server has to check it too. */
const minLength = 8;

export interface SignupValues {
  name: string;
  email: string;
  password: string;
}

export interface SignupFormProps
  extends Pick<AuthCardProps<SignupValues>, "onSubmit" | "onProvider" | "lastUsed" | "className"> {
  loginHref: string;
  termsHref: string;
  privacyHref: string;
}

/** Creates an account. It catches typos in the email and counts the password's characters. */
export function SignupForm({ loginHref, termsHref, privacyHref, ...props }: SignupFormProps) {
  const [password, setPassword] = useState("");

  return (
    <AuthCard<SignupValues>
      title="Create your account"
      intro={
        <>
          Already have one?{" "}
          <a href={loginHref} className={linkClassName}>
            Sign in
          </a>
        </>
      }
      action="Create account"
      footer={
        <>
          By creating an account, you agree to our{" "}
          <a href={termsHref} className={linkClassName}>
            Terms
          </a>{" "}
          and{" "}
          <a href={privacyHref} className={linkClassName}>
            Privacy Policy
          </a>
          .
        </>
      }
      {...props}
    >
      <Input
        label="Name"
        name="name"
        autoComplete="name"
        required
        validate={(name) => (name.trim() ? undefined : "Type your name first.")}
        inputClassName={fieldClassName}
      />
      <EmailInput inputClassName={fieldClassName} />
      <PasswordInput
        label="Password"
        name="password"
        autoComplete="new-password"
        required
        value={password}
        onValueChange={setPassword}
        // The meter below the box says how many characters are missing.
        validate={(text) => {
          if (!text) return "Choose a password first.";
          if (text.length < minLength) return "That password is too short.";
        }}
        description={<LengthMeter length={password.length} />}
        inputClassName={fieldClassName}
      />
    </AuthCard>
  );
}

/** One piece for every character that's needed. Once they are all there, they become one bar. */
function LengthMeter({ length }: { length: number }) {
  const missing = Math.max(minLength - length, 0);
  let text = `${missing} more character${missing === 1 ? "" : "s"}`;
  if (length === 0) text = `At least ${minLength} characters`;
  else if (missing === 0) text = "Long enough";

  return (
    <span className="flex items-center gap-3">
      <span
        aria-hidden
        className={cn(
          "flex h-1.5 w-28 overflow-hidden rounded-full transition-[gap] duration-300 motion-reduce:transition-none",
          missing ? "gap-1" : "gap-0",
        )}
      >
        {Array.from({ length: minLength }, (_, i) => (
          <span
            key={i}
            className={cn(
              "flex-1 transition-colors motion-reduce:transition-none",
              missing === 0 ? "bg-emerald-500" : i < length ? "bg-foreground" : "bg-border",
            )}
          />
        ))}
      </span>
      {text}
    </span>
  );
}
