"use client";

import type { ReactNode } from "react";
import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import { cn } from "cn";
import { ToneIcon, type Tone } from "@/components/ui/tone-icon";

export interface ToastOptions {
  /** What happened, in a few words. */
  title: ReactNode;
  /** One more sentence, when the title is not enough. */
  description?: ReactNode;
  /** Adds an icon with a color and a shape. */
  tone?: Tone;
  /** One button, such as "Undo". The message goes away when it's pressed. */
  action?: { label: ReactNode; onClick: () => void };
  /** How long it stays, in milliseconds. `0` keeps it until it's closed. */
  duration?: number;
}

const manager = ToastPrimitive.createToastManager<{ tone?: Tone }>();

let count = 0;

function toManager(options: ToastOptions | string, id: string) {
  const { title, description, tone, action, duration }: ToastOptions =
    typeof options === "string" ? { title: options } : options;

  return {
    title,
    description,
    data: { tone },
    timeout: duration,
    // Something that went wrong is announced right away, the rest when there is a pause.
    priority: tone === "danger" ? ("high" as const) : ("low" as const),
    actionProps: action && {
      children: action.label,
      onClick: () => {
        manager.close(id);
        action.onClick();
      },
    },
  };
}

/**
 * Shows a short message in the corner. Call it from anywhere: `toast("Link copied")`, or
 * `toast({ title, description, tone, action })`. It returns an id for `toast.close(id)`.
 */
export function toast(options: ToastOptions | string) {
  const id = `message-${++count}`;
  return manager.add({ id, ...toManager(options, id) });
}

/** Closes one message, or all of them without an id. */
toast.close = (id?: string) => manager.close(id);

type Message<Input> = ToastOptions | string | ((input: Input) => ToastOptions | string);

/** Follows something that takes a while. The same message changes when it's done. */
toast.promise = <Result,>(
  promise: Promise<Result>,
  messages: {
    loading: ToastOptions | string;
    success: Message<Result>;
    error: Message<unknown>;
  },
) => {
  const id = `message-${++count}`;

  function finish<Input>(message: Message<Input>, input: Input, tone: Tone) {
    const options = typeof message === "function" ? message(input) : message;
    return toManager({ tone, ...(typeof options === "string" ? { title: options } : options) }, id);
  }

  const followed = manager.promise(promise, {
    loading: { id, ...toManager(messages.loading, id) },
    success: (result) => finish(messages.success, result, "success"),
    error: (error: unknown) => finish(messages.error, error, "danger"),
  });
  // People already read what went wrong, so it isn't reported as an error that nobody took care of.
  followed.catch(() => {});
  return followed;
};

export interface ToasterProps {
  /** Name of the close button. Translate it with the rest of your app. */
  closeLabel?: string;
  /** Names the corner for screen readers. The F6 key jumps to it. */
  label?: string;
  /** How many are in view at once. */
  limit?: number;
}

/** Put it once in your app, next to everything else. This is where the messages show up. */
export function Toaster({ closeLabel = "Close", label = "Notifications", limit = 3 }: ToasterProps) {
  return (
    <ToastPrimitive.Provider toastManager={manager} limit={limit}>
      <ToastPrimitive.Portal>
        <ToastPrimitive.Viewport
          aria-label={label}
          className="fixed right-4 bottom-4 z-60 w-[calc(100vw-2rem)] outline-none sm:right-6 sm:bottom-6 sm:w-92"
        >
          <Messages closeLabel={closeLabel} />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  );
}

function Messages({ closeLabel }: { closeLabel: string }) {
  const { toasts } = ToastPrimitive.useToastManager<{ tone?: Tone }>();

  return toasts.map((message) => (
    <ToastPrimitive.Root
      key={message.id}
      toast={message}
      swipeDirection={["right", "down"]}
      className={cn(
        // The newest one is in front. The others peek out behind it, a little paler, until the mouse is on them.
        "absolute right-0 bottom-0 z-[calc(100-var(--toast-index))] h-(--h) w-full origin-bottom rounded-xl text-primary-foreground shadow-xl select-none forced-colors:border",
        "bg-[color-mix(in_oklab,var(--primary),var(--background)_calc(var(--toast-index)*22%))] data-expanded:bg-primary",
        "[--h:var(--toast-frontmost-height,var(--toast-height))] [--scale:calc(max(0,1-var(--toast-index)*0.06))]",
        "[transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-var(--toast-index)*0.625rem-(1-var(--scale))*var(--h)))_scale(var(--scale))]",
        "data-expanded:[--h:var(--toast-height)] data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-var(--toast-offset-y)-var(--toast-index)*0.5rem))]",
        // Keeps the mouse on the pile in the small gaps between them.
        "after:absolute after:inset-x-0 after:top-full after:h-2",
        "transition-[transform,opacity,height,background-color] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] data-swiping:transition-none motion-reduce:transition-none",
        "data-limited:opacity-0 data-ending-style:opacity-0 data-starting-style:[transform:translateY(calc(100%+1.5rem))]",
        "data-ending-style:not-data-swipe-direction:[transform:translateY(calc(100%+1.5rem))] data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(100%+1.5rem))] data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(100%+1.5rem))]",
        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      )}
    >
      <ToastPrimitive.Content className="flex items-center gap-3 overflow-hidden p-3.5 pr-2.5 transition-opacity duration-200 data-behind:opacity-0 data-expanded:opacity-100 motion-reduce:transition-none">
        {message.type === "loading" ? <Spinner /> : message.data?.tone && <ToneIcon tone={message.data.tone} />}
        <div className="min-w-0 flex-1 py-0.5 text-sm">
          <ToastPrimitive.Title className="font-semibold" />
          <ToastPrimitive.Description className="mt-0.5 text-pretty opacity-75" />
        </div>
        <ToastPrimitive.Action className="h-8 shrink-0 cursor-pointer rounded-md bg-primary-foreground px-3 text-[0.8125rem] font-semibold text-primary transition-[opacity,scale] focus-visible:outline-hidden hover:opacity-85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-primary active:scale-[0.97] motion-reduce:transition-none" />
        <ToastPrimitive.Close
          aria-label={closeLabel}
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-md opacity-65 transition-[background-color,opacity] focus-visible:outline-hidden hover:bg-primary-foreground/15 hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
        >
          <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-4">
            <path d="m4 4 8 8m0-8-8 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </ToastPrimitive.Close>
      </ToastPrimitive.Content>
    </ToastPrimitive.Root>
  ));
}

function Spinner() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-6 shrink-0 animate-spin p-0.5 motion-reduce:animate-none">
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
      <path d="M14.5 8A6.5 6.5 0 0 0 8 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
