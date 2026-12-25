"use client";

import { useId, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent } from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { cn } from "cn";
import {
  controlClassName,
  Field,
  labelClassName,
  type AccessibleName,
  type FieldProps,
} from "@/components/ui/field-parts";

/** The words inside. Translate them with the rest of your app. */
const words = {
  shade: "Shade",
  shadeText: (saturation: number, brightness: number) => `Saturation ${saturation}%, brightness ${brightness}%`,
  hue: "Hue",
  code: "Color code",
  eyedropper: "Pick a color from the screen",
  presets: "Suggested colors",
};

export type ColorPickerProps = FieldProps &
  AccessibleName & {
    /** A color like "#1f5eff". Without it, there is none at the start. */
    defaultValue?: string;
    /** The color, when you control it with `onValueChange`. An empty text is no color. */
    value?: string;
    onValueChange?: (color: string) => void;
    /** Colors people can pick with one press, like the ones of your brand. */
    presets?: readonly { label: string; value: string }[];
    placeholder?: string;
    /** The name the color is sent with, as #1f5eff. */
    name?: string;
    required?: boolean;
    disabled?: boolean;
    labels?: Partial<typeof words>;
  };

/** Picks any color, by its shade and hue, by its code, or from the screen. */
export function ColorPicker({
  defaultValue = "",
  value,
  onValueChange,
  presets = [],
  placeholder = "Pick a color",
  label,
  "aria-label": ariaLabel,
  description,
  error,
  name,
  required,
  disabled,
  labels,
  className,
}: ColorPickerProps) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [ownValue, setOwnValue] = useState(defaultValue);
  const color = (value ?? ownValue).toLowerCase();
  const say = { ...words, ...labels };

  // Black has no hue, and gray has none either. This remembers the one people had before.
  const [kept, setKept] = useState<Hsv>({ hue: 0, saturation: 0, brightness: 0 });
  const hsv = toHex(kept) === color ? kept : toHsv(color || "#ffffff");

  function change(next: string) {
    setOwnValue(next);
    onValueChange?.(next);
  }

  function changePart(part: Partial<Hsv>) {
    const next = { ...hsv, ...part };
    setKept(next);
    change(toHex(next));
  }

  return (
    <Field
      name={name}
      disabled={disabled}
      description={description}
      error={error}
      messagesId={id}
      className={cn("group/color relative", className)}
    >
      {label != null && (
        <FieldPrimitive.Label id={`${id}-label`} className={labelClassName}>
          {label}
        </FieldPrimitive.Label>
      )}
      <PopoverPrimitive.Root>
        <PopoverPrimitive.Trigger
          ref={trigger}
          disabled={disabled}
          aria-label={ariaLabel && `${ariaLabel}, ${color || placeholder}`}
          aria-labelledby={label != null ? `${id}-label ${id}-value` : undefined}
          aria-describedby={`${id}-description ${id}-error`}
          className={cn(
            controlClassName,
            "flex cursor-pointer items-center gap-2.5 px-2 text-left select-none group-data-invalid/color:border-destructive data-popup-open:border-ring data-popup-open:ring-3 data-popup-open:ring-ring/25",
          )}
        >
          <span
            aria-hidden
            style={{ backgroundColor: color || undefined }}
            className="relative size-6 shrink-0 overflow-hidden rounded-[0.25rem] inset-ring inset-ring-foreground/15 forced-color-adjust-none"
          >
            {/* The sign for "no color". */}
            {!color && <span className="absolute top-1/2 left-1/2 h-px w-9 -translate-1/2 -rotate-45 bg-destructive" />}
          </span>
          <span id={`${id}-value`} className={cn("truncate", color ? "font-medium uppercase" : "text-muted-foreground")}>
            {color || placeholder}
          </span>
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Positioner align="start" sideOffset={6} collisionPadding={8} className="z-50 outline-none">
            <PopoverPrimitive.Popup
              aria-label={ariaLabel}
              aria-labelledby={label != null ? `${id}-label` : undefined}
              className="flex w-64 max-w-(--available-width) origin-(--transform-origin) flex-col gap-3 rounded-xl border border-border bg-popover p-3 text-sm text-popover-foreground shadow-lg outline-none transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none"
            >
              <Shades hsv={hsv} color={color} label={say.shade} text={say.shadeText} onChange={changePart} />
              <SliderPrimitive.Root
                value={hsv.hue}
                max={359}
                onValueChange={(hue) =>
                  // On white, gray and black, another hue changes nothing. A little color shows what it does.
                  changePart({ hue, ...(!hsv.saturation && { saturation: 60 }), ...(!hsv.brightness && { brightness: 80 }) })
                }
              >
                <SliderPrimitive.Control className="flex h-6 cursor-pointer touch-none items-center px-2.5">
                  {/* The bar has room for half the thumb at both ends. They are red, like the colors next to them. */}
                  <SliderPrimitive.Track className="relative h-4 w-full forced-color-adjust-none before:absolute before:-inset-x-2.5 before:inset-y-0 before:rounded-full before:px-2.5 before:[background:linear-gradient(to_right,red,yellow,lime,cyan,blue,magenta,red)_content-box,red] rtl:before:-scale-x-100">
                    <SliderPrimitive.Thumb aria-label={say.hue} className="group/thumb outline-none">
                      <span
                        style={{ backgroundColor: `hsl(${hsv.hue} 100% 50%)` }}
                        className="block size-5 rounded-full border-3 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.25),0_1px_3px_rgb(0_0_0/0.3)] group-has-focus-visible/thumb:ring-3 group-has-focus-visible/thumb:ring-ring"
                      />
                    </SliderPrimitive.Thumb>
                  </SliderPrimitive.Track>
                </SliderPrimitive.Control>
              </SliderPrimitive.Root>
              <div className="flex gap-2">
                <Code color={color} label={say.code} onChange={change} />
                <Eyedropper label={say.eyedropper} onPick={change} />
              </div>
              {presets.length > 0 && (
                <div role="group" aria-label={say.presets} className="flex flex-wrap gap-1.5">
                  {presets.map((preset) => {
                    const isPicked = preset.value.toLowerCase() === color;
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        aria-label={preset.label}
                        aria-pressed={isPicked}
                        onClick={() => change(preset.value.toLowerCase())}
                        style={{ backgroundColor: preset.value, color: isLight(preset.value) ? "#000" : "#fff" }}
                        className="grid size-7 cursor-pointer place-items-center rounded-md inset-ring inset-ring-foreground/15 forced-color-adjust-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover pointer-coarse:size-8"
                      >
                        {isPicked && (
                          <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-4">
                            <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </PopoverPrimitive.Popup>
          </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
      {/* What a form sends and checks. Pressing the label ends up here, so it passes the focus on. */}
      <FieldPrimitive.Control
        value={color}
        required={required}
        tabIndex={-1}
        aria-hidden
        onFocus={() => trigger.current?.focus()}
        className="pointer-events-none absolute bottom-0 left-0 size-px opacity-0"
      />
    </Field>
  );
}

interface ShadesProps {
  hsv: Hsv;
  color: string;
  label: string;
  text: (saturation: number, brightness: number) => string;
  onChange: (part: Partial<Hsv>) => void;
}

/** The square with every shade of one hue. More color is on the right, and more light at the top. */
function Shades({ hsv: { hue, saturation, brightness }, color, label, text, onChange }: ShadesProps) {
  const isHeld = useRef(false);

  function moveTo({ clientX, clientY, currentTarget }: PointerEvent<HTMLElement>) {
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    onChange({
      saturation: clamp(((clientX - left) / width) * 100),
      brightness: clamp(100 - ((clientY - top) / height) * 100),
    });
  }

  function moveWithKeys(event: KeyboardEvent) {
    const step = event.shiftKey ? 10 : 1;
    const part = {
      ArrowLeft: { saturation: clamp(saturation - step) },
      ArrowRight: { saturation: clamp(saturation + step) },
      ArrowUp: { brightness: clamp(brightness + step) },
      ArrowDown: { brightness: clamp(brightness - step) },
    }[event.key];
    if (!part) return;
    event.preventDefault();
    onChange(part);
  }

  return (
    <div
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.querySelector<HTMLElement>("[role=slider]")!.focus({ preventScroll: true });
        isHeld.current = true;
        moveTo(event);
      }}
      onPointerMove={(event) => isHeld.current && moveTo(event)}
      onLostPointerCapture={() => (isHeld.current = false)}
      // Fingers move the ring, and not the `Drawer` it may be in.
      data-base-ui-swipe-ignore=""
      style={{
        backgroundImage: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)`,
        backgroundColor: `hsl(${hue} 100% 50%)`,
      }}
      className="relative h-40 cursor-crosshair touch-none rounded-lg forced-color-adjust-none"
    >
      <span
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuenow={Math.round(saturation)}
        aria-valuetext={text(Math.round(saturation), Math.round(brightness))}
        onKeyDown={moveWithKeys}
        style={{ left: `${saturation}%`, top: `${100 - brightness}%`, backgroundColor: color || "#fff" }}
        className="absolute size-5 -translate-1/2 rounded-full border-3 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.25),0_1px_3px_rgb(0_0_0/0.3)] outline-none focus-visible:ring-3 focus-visible:ring-ring"
      />
    </div>
  );
}

/** The code of the color. It counts as soon as it's a whole one. */
function Code({ color, label, onChange }: { color: string; label: string; onChange: (color: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      aria-label={label}
      value={draft ?? color}
      placeholder="#000000"
      spellCheck={false}
      autoComplete="off"
      onFocus={(event) => event.currentTarget.select()}
      onChange={({ currentTarget: { value } }) => {
        setDraft(value);
        const code = readCode(value);
        if (code) onChange(code);
      }}
      onKeyDown={(event) => {
        // It isn't in the form, so it must not send it.
        if (event.key !== "Enter") return;
        event.preventDefault();
        setDraft(null);
      }}
      onBlur={() => setDraft(null)}
      className={cn(controlClassName, "h-9 px-2.5 uppercase placeholder:text-muted-foreground")}
    />
  );
}

type EyeDropperApi = new () => { open: () => Promise<{ sRGBHex: string }> };
const eyeDropper = () => (window as { EyeDropper?: EyeDropperApi }).EyeDropper;

/** Takes a color from anywhere on the screen. Only some browsers can do that, so the others don't show it. */
function Eyedropper({ label, onPick }: { label: string; onPick: (color: string) => void }) {
  const isThere = useSyncExternalStore(
    () => () => {},
    () => Boolean(eyeDropper()),
    () => false,
  );
  if (!isThere) return null;

  async function pick() {
    try {
      const { sRGBHex } = await new (eyeDropper()!)().open();
      onPick(sRGBHex.toLowerCase());
    } catch {
      // Escape ends it without a color.
    }
  }

  return (
    <button
      type="button"
      aria-label={label}
      onClick={pick}
      className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-input text-foreground transition-colors focus-visible:outline-hidden hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover motion-reduce:transition-none"
    >
      <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-4">
        <path d="m8.75 4.25 3 3M7.5 5.5l3 3-4.6 4.6a1.5 1.5 0 0 1-1 .43l-1.65.08.08-1.65a1.5 1.5 0 0 1 .43-1L7.5 5.5Zm2.25-2.25.7-.7a1.59 1.59 0 0 1 2.25 0l.75.75a1.59 1.59 0 0 1 0 2.25l-.7.7-3-3Z" />
      </svg>
    </button>
  );
}

/** A color by its hue from 0 to 360, and the rest from 0 to 100. */
interface Hsv {
  hue: number;
  saturation: number;
  brightness: number;
}

const clamp = (value: number) => Math.min(Math.max(value, 0), 100);

/** "1F5EFF", "#1f5eff" and "#15f" are fine. Returns the long one, or nothing. */
function readCode(text: string) {
  const code = text.trim().toLowerCase().match(/^#?([\da-f]{3}|[\da-f]{6})$/)?.[1];
  if (!code) return;
  return `#${code.length === 3 ? code.replace(/./g, "$&$&") : code}`;
}

/** Red, green and blue, from 0 to 1. */
const partsOf = (color: string) =>
  [1, 3, 5].map((start) => parseInt((readCode(color) ?? "#ffffff").slice(start, start + 2), 16) / 255);

function toHsv(color: string): Hsv {
  const [red, green, blue] = partsOf(color);
  const high = Math.max(red, green, blue);
  const spread = high - Math.min(red, green, blue);
  const sixth = !spread
    ? 0
    : high === red
      ? ((green - blue) / spread + 6) % 6
      : high === green
        ? (blue - red) / spread + 2
        : (red - green) / spread + 4;
  return { hue: sixth * 60, saturation: high ? (spread / high) * 100 : 0, brightness: high * 100 };
}

function toHex({ hue, saturation, brightness }: Hsv) {
  const part = (offset: number) => {
    const place = (offset + hue / 60) % 6;
    const light = (brightness / 100) * (1 - (saturation / 100) * Math.max(Math.min(place, 4 - place, 1), 0));
    return Math.round(light * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${part(5)}${part(3)}${part(1)}`;
}

/** Whether black is easier to see on it than white. */
function isLight(color: string) {
  const [red, green, blue] = partsOf(color).map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue > 0.179;
}
