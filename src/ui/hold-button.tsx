"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

export interface HoldButtonProps {
  /** Say that people have to hold it, like "Hold to delete". */
  children: ReactNode;
  /** Runs once it was held long enough. */
  onConfirm: () => void;
  /** How long people hold it. */
  seconds?: number;
  /**
   * Screen readers and voice control can't hold a button. For them the first press shows this text,
   * and the second one counts.
   */
  againLabel?: string;
  size?: "sm" | "default" | "lg";
  disabled?: boolean;
  className?: string;
}

/** For something that can't be undone. Nothing happens until it was held for a moment. */
export function HoldButton({
  children,
  onConfirm,
  seconds = 1.2,
  againLabel = "Press again to confirm",
  size,
  disabled,
  className,
}: HoldButtonProps) {
  const [held, setHeld] = useState(false);
  /** When it asked for the second press. */
  const [askedAt, setAskedAt] = useState<number | null>(null);
  const asking = askedAt !== null;
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** The last time a mouse, a finger or a key was down. It ends in the future while they still are. */
  const press = useRef({ start: 0, end: -Infinity });

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (askedAt === null) return;
    const forget = setTimeout(() => setAskedAt(null), 5000);
    return () => clearTimeout(forget);
  }, [askedAt]);

  function hold({ type, currentTarget }: PointerEvent | KeyboardEvent) {
    press.current = { start: performance.now(), end: Infinity };
    setAskedAt(null);
    setHeld(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setHeld(false);
      ignoreRelease(currentTarget, type === "keydown");
      onConfirm();
    }, seconds * 1000);
  }

  function letGo() {
    if (press.current.end !== Infinity) return;
    press.current.end = performance.now();
    clearTimeout(timer.current);
    setHeld(false);
  }

  /** A press that was too short also ends in a click. One from a screen reader comes without a press, or takes no time. */
  function click({ timeStamp }: MouseEvent) {
    const { start, end } = press.current;
    if (end - start > 10 && timeStamp - end < 500) return;
    if (!asking) setAskedAt(timeStamp);
    // A double click is no answer.
    else if (timeStamp - askedAt > 600) {
      setAskedAt(null);
      onConfirm();
    }
  }

  const isPressKey = ({ key }: KeyboardEvent) => key === "Enter" || key === " ";

  return (
    <>
      <Button
        variant="outline"
        size={size}
        disabled={disabled}
        onPointerDown={(event) => event.button === 0 && hold(event)}
        onPointerUp={letGo}
        onPointerLeave={letGo}
        onPointerCancel={letGo}
        onKeyDown={(event) => isPressKey(event) && !event.repeat && hold(event)}
        onKeyUp={(event) => isPressKey(event) && letGo()}
        onBlur={letGo}
        // A long press opens a menu on many phones.
        onContextMenu={(event) => event.preventDefault()}
        onClick={click}
        className={cn(
          "overflow-hidden text-destructive [-webkit-touch-callout:none] hover:text-destructive active:scale-100",
          className,
        )}
      >
        {asking ? againLabel : children}
        {/* The same text in white on red, uncovered from one side to the other. It says how long it still takes, so it also moves for people who want less motion. */}
        <span
          aria-hidden
          style={held ? { transitionDuration: `${seconds}s` } : undefined}
          className={cn(
            "absolute -inset-px grid place-items-center bg-destructive text-white transition-[clip-path] duration-200 ease-out dark:text-black",
            held
              ? "ease-linear [clip-path:inset(0)]"
              : "[clip-path:inset(0_100%_0_0)] rtl:[clip-path:inset(0_0_0_100%)]",
          )}
        >
          <span className="inline-flex items-center gap-[inherit]">{asking ? againLabel : children}</span>
        </span>
      </Button>
      <span role="status" className="sr-only">
        {asking && againLabel}
      </span>
    </>
  );
}

/**
 * When it's done, the finger or the key is still down, and there may be another button in this place
 * by then. Letting go must not press that one.
 */
function ignoreRelease(button: Element, isKey: boolean) {
  button.addEventListener("touchend", (event) => event.preventDefault(), { once: true });
  if (!isKey) return;
  const ignore = (event: globalThis.KeyboardEvent) => event.repeat && event.preventDefault();
  window.addEventListener("keydown", ignore, true);
  window.addEventListener("keyup", () => window.removeEventListener("keydown", ignore, true), {
    capture: true,
    once: true,
  });
}
