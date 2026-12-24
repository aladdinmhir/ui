"use client";

import { PasswordInput } from "@/components/ui/password-input";
import { AuthCard, fieldClassName, linkClassName, type AuthCardProps } from "./auth-card";
import { EmailInput } from "./email-input";

export interface LoginValues {
  email: string;
  password: string;
}

export interface LoginFormProps
  extends Pick<AuthCardProps<LoginValues>, "onSubmit" | "onProvider" | "lastUsed" | "className"> {
  signupHref: string;
  /** Where people go when they forgot their password. */
  resetHref: string;
}

/** Signs people in with their email and password, or with an account they already have. */
export function LoginForm({ signupHref, resetHref, ...props }: LoginFormProps) {
  return (
    <AuthCard<LoginValues>
      title="Sign in"
      intro={
        <>
          New here?{" "}
          <a href={signupHref} className={linkClassName}>
            Create an account
          </a>
        </>
      }
      action="Sign in"
      {...props}
    >
      <EmailInput autoComplete="username" inputClassName={fieldClassName} />
      <div className="relative">
        <PasswordInput
          label="Password"
          name="password"
          autoComplete="current-password"
          required
          validate={(password) => (password ? undefined : "Type your password first.")}
          inputClassName={fieldClassName}
        />
        {/* Sits next to the label, but the Tab key gets to it after the password. */}
        <a href={resetHref} className={`absolute top-0 right-0 text-sm ${linkClassName}`}>
          Forgot password?
        </a>
      </div>
    </AuthCard>
  );
}
