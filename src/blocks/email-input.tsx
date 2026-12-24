"use client";

import { useRef, useState } from "react";
import { Input } from "@/components/ui/input";

export interface EmailInputProps {
  label?: string;
  /** What the browser fills in. A login form uses "username". */
  autoComplete?: string;
  inputClassName?: string;
}

/** The email box of a form. It spots typos like ada@gmial.com and offers the right one. */
export function EmailInput({
  label = "Email",
  autoComplete = "email",
  inputClassName,
}: EmailInputProps) {
  const box = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const fixed = fixTypo(email);

  return (
    <Input
      ref={box}
      label={label}
      type="email"
      name="email"
      autoComplete={autoComplete}
      required
      value={email}
      onValueChange={setEmail}
      validate={checkEmail}
      inputClassName={inputClassName}
      description={
        fixed && (
          <>
            Did you mean{" "}
            <button
              type="button"
              className="cursor-pointer rounded-sm font-semibold wrap-anywhere text-foreground underline underline-offset-4 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => {
                setEmail(fixed);
                // This button is about to go away, and the keyboard needs somewhere to be.
                box.current?.focus();
              }}
            >
              {fixed}
            </button>
            ?
          </>
        )
      }
    />
  );
}

function checkEmail(email: string) {
  if (!email.trim()) return "Type your email first.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(email.trim())) {
    return "That email isn’t complete. It should look like name@example.com.";
  }
}

// Popular ones, and two real ones that only look like a typo.
const domains = [
  "gmail.com",
  "outlook.com",
  "hotmail.com",
  "icloud.com",
  "yahoo.com",
  "ymail.com",
  "mail.com",
];

/** Turns ada@gmial.com into ada@gmail.com. Returns nothing when the email looks right. */
function fixTypo(email: string) {
  const [name, ending = ""] = email.trim().split("@");
  const typed = ending.toLowerCase();
  if (!name || domains.includes(typed)) return;
  // "gmail.co" can be someone who is still typing, so a beginning is never a typo.
  const meant = domains.find((domain) => !domain.startsWith(typed) && isOneSlipAway(typed, domain));
  return meant && `${name}@${meant}`;
}

/** One letter that's wrong, missing or extra, or two that switched places. */
function isOneSlipAway(typed: string, meant: string) {
  let i = 0;
  while (typed[i] === meant[i]) i++;
  const [a, b] = [typed.slice(i), meant.slice(i)];
  return (
    a.slice(1) === b.slice(1) ||
    a === b.slice(1) ||
    a.slice(1) === b ||
    (a[0] === b[1] && a[1] === b[0] && a.slice(2) === b.slice(2))
  );
}
