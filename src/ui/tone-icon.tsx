import type { ReactNode } from "react";
import { cn } from "cn";

/** What a message is about. */
export type Tone = "info" | "success" | "warning" | "danger";

/** Every tone has a shape of its own, so people who can't tell the colors apart still see it. */
const tones: Record<Tone, { color: string; shape: ReactNode; mark: string }> = {
  info: { color: "#3d7bff", shape: <circle cx="12" cy="12" r="11" />, mark: "M12 11.5v5M12 7.5v.01" },
  success: {
    color: "#1fc77e",
    shape: (
      <path d="M21.24 8.17a4.4 4.4 0 0 1 0 7.66 4.4 4.4 0 0 1-5.41 5.41 4.4 4.4 0 0 1-7.66 0 4.4 4.4 0 0 1-5.41-5.41 4.4 4.4 0 0 1 0-7.66 4.4 4.4 0 0 1 5.41-5.41 4.4 4.4 0 0 1 7.66 0 4.4 4.4 0 0 1 5.41 5.41Z" />
    ),
    mark: "m7.75 12.5 3 3 5.5-6.5",
  },
  warning: {
    color: "#ffcf3f",
    shape: <path d="M12 3.2 21.4 20H2.6Z" strokeWidth="3" strokeLinejoin="round" />,
    mark: "M12 9.5v4M12 17.25v.01",
  },
  danger: {
    color: "#ff5d5d",
    shape: (
      <path
        d="M8.07 2.5h7.86l5.57 5.57v7.86l-5.57 5.57H8.07L2.5 15.93V8.07Z"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    ),
    mark: "m9 9 6 6m0-6-6 6",
  },
};

/** The little shape in front of a message. Its mark draws itself when it shows up. */
export function ToneIcon({ tone, className }: { tone: Tone; className?: string }) {
  const { color, shape, mark } = tones[tone];

  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" className={cn("size-6 shrink-0", className)}>
      <g fill={color} stroke={color} strokeWidth="0">
        {shape}
      </g>
      <path
        d={mark}
        stroke="#000"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength="1"
        strokeDasharray="1 2"
        className="transition-[stroke-dashoffset] delay-150 duration-300 ease-out starting:[stroke-dashoffset:1.1] motion-reduce:transition-none"
      />
    </svg>
  );
}
