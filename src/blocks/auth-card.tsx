"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { Form } from "@base-ui/react/form";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

// What the login form and the sign-up form share.

/** Remove one here and its button is gone from both forms. */
const providers = {
  google: { name: "Google", Logo: GoogleLogo },
  apple: { name: "Apple", Logo: AppleLogo },
};

export type Provider = keyof typeof providers;
const providerIds = Object.keys(providers) as Provider[];

/** The bigger boxes that both forms use. */
export const fieldClassName = "h-12 rounded-xl px-4 sm:text-base";

export const linkClassName =
  "rounded-sm font-semibold text-foreground underline decoration-foreground/30 underline-offset-4 focus-visible:outline-hidden transition-colors hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transition-none";

export interface AuthCardProps<Values> {
  /**
   * Sends the form. Return what is wrong by field, like `{ email: "…" }`, to show it there.
   * Return nothing when it worked.
   */
  onSubmit: (values: Values) => Promise<{ [Name in keyof Values]?: string } | void>;
  /** Sends someone to Google or Apple. */
  onProvider: (provider: Provider) => Promise<void>;
  /** What this person used last time. A small tag keeps them from making a second account. */
  lastUsed?: Provider;
  title: string;
  /** The line under the title. */
  intro: ReactNode;
  /** Text of the main button. */
  action: string;
  /** The fields. Each `name` is a key in `Values`. */
  children: ReactNode;
  /** Small print under the main button. */
  footer?: ReactNode;
  className?: string;
}

/** The card around the fields. It handles waiting, mistakes and a connection that fails. */
export function AuthCard<Values>({
  onSubmit,
  onProvider,
  lastUsed,
  title,
  intro,
  action,
  children,
  footer,
  className,
}: AuthCardProps<Values>) {
  const titleId = useId();
  const card = useRef<HTMLElement>(null);
  const [pending, setPending] = useState<Provider | "form">();
  const [failed, setFailed] = useState(false);
  const [errors, setErrors] = useState({});

  /** One request at a time, so a second press never sends anything twice. */
  async function run(what: Provider | "form", request: () => ReturnType<typeof onSubmit>) {
    if (pending) return;
    setPending(what);
    setFailed(false);
    try {
      const wrong = await request();
      setErrors(wrong ?? {});
      if (wrong) shake(card.current);
    } catch {
      setFailed(true);
    } finally {
      setPending(undefined);
    }
  }

  const buttonProps = (what: Provider | "form") => ({
    size: "lg" as const,
    // Less padding than usual, so the text fits on the smallest phones.
    className: "w-full px-3",
    loading: pending === what,
    disabled: pending !== undefined && pending !== what,
  });

  return (
    <section
      ref={card}
      aria-labelledby={titleId}
      className={cn(
        "w-full max-w-[26rem] rounded-2xl border border-border bg-card p-6 text-card-foreground sm:p-8",
        className,
      )}
    >
      <h2 id={titleId} className="text-3xl leading-tight font-bold tracking-tight text-balance">
        {title}
      </h2>
      <p className="mt-1.5 text-muted-foreground">{intro}</p>

      <div className="mt-7 grid gap-3">
        {providerIds.map((id) => {
          const { name, Logo } = providers[id];
          return (
            <Button
              key={id}
              variant="outline"
              onClick={() => run(id, () => onProvider(id))}
              {...buttonProps(id)}
            >
              <Logo />
              Continue with {name}
              {lastUsed === id && (
                <span className="absolute -top-2.5 right-3 rounded-full bg-primary px-2 text-[0.6875rem] leading-5 text-primary-foreground">
                  Last used
                </span>
              )}
            </Button>
          );
        })}
      </div>

      <p className="my-5 flex items-center gap-3 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
        or
      </p>

      <Form
        // Someone who presses Enter before the page is ready sends the form without React.
        // With "post", the password stays out of the address bar.
        method="post"
        errors={errors}
        onFormSubmit={(values) => run("form", () => onSubmit(values as Values))}
        className="grid gap-4"
      >
        {children}
        <div className="mt-2 grid gap-3">
          {failed && (
            <p role="alert" className="text-sm font-medium text-destructive">
              That didn’t go through. Check your connection and try again.
            </p>
          )}
          <Button type="submit" {...buttonProps("form")}>
            {action}
          </Button>
        </div>
      </Form>

      {footer && <p className="mt-4 text-sm text-balance text-muted-foreground">{footer}</p>}
    </section>
  );
}

/** Like someone shaking their head. */
function shake(element: HTMLElement | null) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  element?.animate(
    { translate: ["0", "-10px", "8px", "-5px", "3px", "0"] },
    { duration: 420, easing: "ease-out" },
  );
}

function GoogleLogo() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5">
      <path fill="#4285f4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1Z" />
      <path fill="#34a853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
      <path fill="#fbbc05" d="M5.84 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84Z" />
      <path fill="#ea4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.9 10.9 0 0 0 12 1 11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z" />
    </svg>
  );
}

function AppleLogo() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="size-5">
      <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09ZM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
    </svg>
  );
}
