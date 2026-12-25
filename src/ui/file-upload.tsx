"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { cn } from "cn";
import { Field, labelClassName, type AccessibleName, type FieldProps } from "@/components/ui/field-parts";

export type FileUploadProps = FieldProps &
  AccessibleName & {
    /** What people can pick, like "image/*,.pdf". */
    accept?: string;
    /** Lets people pick more than one. */
    multiple?: boolean;
    /** The largest file that is fine, in megabytes. */
    maxMegabytes?: number;
    /** Runs when files are added or removed, with all that are left. Upload them from here. */
    onFilesChange?: (files: File[]) => void;
    /** How far a file is, from 0 to 100. Leave it out, or return nothing, to show no bar. */
    progress?: (file: File) => number | undefined;
    /** What the box says. */
    prompt?: ReactNode;
    /** Names the button that takes a file away. Translate these with the rest of your app. */
    removeLabel?: (name: string) => string;
    tooBigText?: (name: string, megabytes: number) => string;
    wrongTypeText?: (name: string) => string;
    /** The name the files are sent with. */
    name?: string;
    required?: boolean;
    disabled?: boolean;
  };

/** Checks a file the way browsers read `accept`. They only do it themselves for picked files, not for dropped ones. */
const isAccepted = ({ name, type }: File, accept?: string) =>
  !accept ||
  accept.split(",").some((entry) => {
    const kind = entry.trim().toLowerCase();
    if (kind === "*" || kind === "*/*") return true;
    if (kind.endsWith("/*")) return type.startsWith(kind.slice(0, -1));
    // Windows says a CSV file is an Excel file, so for "text/csv" the ending ".csv" is fine as well.
    const ending = kind.startsWith(".") ? kind : `.${kind.split("/")[1]}`;
    return type === kind || name.toLowerCase().endsWith(ending);
  });

const keyOf = ({ name, size, lastModified }: File) => `${name}-${size}-${lastModified}`;

/** A box to drop files into, or to press and pick them. */
export function FileUpload({
  accept,
  multiple = false,
  maxMegabytes,
  onFilesChange,
  progress,
  prompt = (
    <>
      Drop {multiple ? "files" : "a file"} here, or{" "}
      <span className="underline decoration-2 underline-offset-3">pick {multiple ? "some" : "one"}</span>
    </>
  ),
  removeLabel = (name) => `Remove ${name}`,
  tooBigText = (name, megabytes) => `${name} is larger than ${megabytes} MB.`,
  wrongTypeText = (name) => `${name} is a type of file that doesn’t work here.`,
  label,
  "aria-label": ariaLabel,
  description,
  error,
  name,
  required,
  disabled,
  className,
}: FileUploadProps) {
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [problem, setProblem] = useState("");
  const [over, setOver] = useState(false);

  /** The browser only remembers the last pick, even a wrong one. This is what a form sends instead. */
  function keepInForm(kept: File[]) {
    const all = new DataTransfer();
    for (const file of kept) all.items.add(file);
    if (input.current) input.current.files = all.files;
  }

  function change(next: File[]) {
    keepInForm(next);
    setFiles(next);
    onFilesChange?.(next);
  }

  // A form that is reset lets go of its files. React does that by itself after a form action.
  useEffect(() => {
    if (!files.length) return;
    const form = input.current?.form;
    const forget = () => change([]);
    form?.addEventListener("reset", forget);
    return () => form?.removeEventListener("reset", forget);
  });

  function add(added: File[]) {
    const fine = added.filter((file) => {
      const wrong = !isAccepted(file, accept)
        ? wrongTypeText(file.name)
        : maxMegabytes && file.size > maxMegabytes * 1024 * 1024
          ? tooBigText(file.name, maxMegabytes)
          : "";
      if (wrong) setProblem(wrong);
      return !wrong;
    });
    if (fine.length === added.length) setProblem("");
    if (!fine.length) return keepInForm(files);
    // Someone who picks the same file again still wants it once.
    const had = new Set(files.map(keyOf));
    change(multiple ? [...files, ...fine.filter((file) => !had.has(keyOf(file)))] : fine.slice(0, 1));
  }

  return (
    <Field
      name={name}
      disabled={disabled}
      error={error || problem}
      className={className}
    >
      {label != null && (
        <FieldPrimitive.Label className={labelClassName}>{label}</FieldPrimitive.Label>
      )}
      <label
        data-over={over || undefined}
        onDragOver={(event) => {
          if (disabled) return;
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
        }}
        onDrop={(event) => {
          if (disabled || !input.current) return;
          event.preventDefault();
          setOver(false);
          // Goes the same way as a pick, so a form notices it too.
          input.current.files = event.dataTransfer.files;
          input.current.dispatchEvent(new Event("change", { bubbles: true }));
        }}
        className={cn(
          "group/drop relative flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed border-input/70 bg-background px-5 py-7 text-center text-sm text-foreground transition-colors duration-150 motion-reduce:transition-none",
          "hover:border-input hover:bg-accent/60 has-focus-visible:border-solid has-focus-visible:border-ring has-focus-visible:outline-hidden has-focus-visible:ring-3 has-focus-visible:ring-ring/25 data-over:border-solid data-over:border-primary data-over:bg-accent has-data-invalid:border-destructive has-disabled:cursor-not-allowed has-disabled:opacity-50",
        )}
      >
        <FieldPrimitive.Control
          ref={input}
          type="file"
          accept={accept}
          multiple={multiple}
          required={required}
          aria-label={ariaLabel}
          onChange={(event) => add([...(event.currentTarget.files ?? [])])}
          className="sr-only"
        />
        {/* It gets out of the way when a file comes close. */}
        <span
          aria-hidden
          className="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground transition-[translate,rotate] duration-300 ease-[cubic-bezier(0.3,1.9,0.5,1)] group-data-over/drop:-translate-y-2 group-data-over/drop:-rotate-8 motion-reduce:transition-none"
        >
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-5">
            <path d="M10 12.5V4M6.5 7 10 3.5 13.5 7" />
            <path d="M3.5 13v1.5a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V13" />
          </svg>
        </span>
        <span className="pointer-events-none flex flex-col gap-0.5">
          <span className="font-semibold">{prompt}</span>
          {description != null && (
            <FieldPrimitive.Description render={<span />} className="text-muted-foreground">
              {description}
            </FieldPrimitive.Description>
          )}
        </span>
      </label>
      {files.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {files.map((file, index) => (
            <FileRow
              key={keyOf(file)}
              file={file}
              progress={progress?.(file)}
              removeLabel={removeLabel(file.name)}
              disabled={disabled}
              onRemove={() => {
                setProblem("");
                change(files.filter((_, other) => other !== index));
                // Its button is gone now, so the keyboard goes on from the box.
                input.current?.focus();
              }}
            />
          ))}
        </ul>
      )}
    </Field>
  );
}

const sizeFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 1 });
const sizeOf = ({ size }: File) =>
  size < 1024 * 1024
    ? `${sizeFormat.format(Math.max(size / 1024, 0.1))} KB`
    : `${sizeFormat.format(size / 1024 / 1024)} MB`;

interface FileRowProps {
  file: File;
  progress?: number;
  removeLabel: string;
  disabled?: boolean;
  onRemove: () => void;
}

function FileRow({ file, progress, removeLabel, disabled, onRemove }: FileRowProps) {
  const done = progress != null && progress >= 100;

  return (
    <li className="relative flex items-center gap-3 overflow-hidden rounded-xl border border-border bg-card p-2 pr-1.5 text-sm text-card-foreground transition-[opacity,translate] duration-250 starting:-translate-y-1.5 starting:opacity-0 motion-reduce:transition-none">
      <Thumbnail file={file} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{file.name}</p>
        <p className="text-xs text-muted-foreground tabular-nums">
          {sizeOf(file)}
          {progress != null && !done && ` · ${Math.round(progress)}%`}
        </p>
      </div>
      {done && (
        <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-4 shrink-0">
          <path
            d="m3.5 8.5 3 3 6-7"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="1"
            strokeDasharray="1 2"
            className="transition-[stroke-dashoffset] delay-200 duration-300 starting:[stroke-dashoffset:1.1] motion-reduce:transition-none"
          />
        </svg>
      )}
      <button
        type="button"
        aria-label={removeLabel}
        disabled={disabled}
        onClick={onRemove}
        className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors focus-visible:outline-hidden enabled:hover:bg-accent enabled:hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
      >
        <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-4">
          <path d="m4 4 8 8m0-8-8 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      </button>
      {progress != null && (
        <span
          role="progressbar"
          aria-label={file.name}
          aria-valuenow={Math.round(progress)}
          style={{ width: `${progress}%` }}
          className={cn(
            "absolute bottom-0 left-0 h-0.75 bg-primary forced-colors:bg-[Highlight] transition-[width,opacity] duration-300 motion-reduce:transition-none",
            done && "opacity-0 delay-300",
          )}
        />
      )}
    </li>
  );
}

/** Shows a small version of a picture, and the type of any other file. */
function Thumbnail({ file }: { file: File }) {
  const [broken, setBroken] = useState(false);

  /** Takes the picture straight from people's computer, and lets go of it afterwards. */
  const show = useCallback(
    (image: HTMLImageElement | null) => {
      if (!image) return;
      const url = URL.createObjectURL(file);
      image.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [file],
  );

  return (
    <span
      aria-hidden
      className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-secondary text-[0.625rem] font-bold text-secondary-foreground uppercase"
    >
      {file.type.startsWith("image/") && !broken ? (
        <img ref={show} alt="" onError={() => setBroken(true)} className="size-full object-cover" />
      ) : (
        file.name.split(".").at(-1)?.slice(0, 4)
      )}
    </span>
  );
}
