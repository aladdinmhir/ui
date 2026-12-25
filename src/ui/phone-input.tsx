"use client";

import { useId, useRef, useState, type ClipboardEvent, type RefObject } from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
// Base UI still calls the search field a preview, so read its changelog before you update.
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { cn } from "cn";
import {
  Field,
  labelClassName,
  type AccessibleName,
  type FieldProps,
  type TextCheck,
} from "@/components/ui/field-parts";
import { scrollClassName } from "@/components/ui/scroll";
import { search } from "@/components/ui/search";

/** Every country with its code. A few share one. The first of them is the one it most likely is. */
const codes = Object.fromEntries(
  "US1 GB44 IT39 RU7 NO47 AU61 MA212 FI358 GP590 AF93 AL355 DZ213 AS1 AD376 AO244 AI1 AG1 AR54 AM374 AW297 AT43 AZ994 BS1 BH973 BD880 BB1 BY375 BE32 BZ501 BJ229 BM1 BT975 BO591 BA387 BW267 BR55 IO246 VG1 BN673 BG359 BF226 BI257 KH855 CM237 CA1 CV238 BQ599 KY1 CF236 TD235 CL56 CN86 CO57 KM269 CG242 CD243 CK682 CR506 CI225 HR385 CU53 CW599 CY357 CZ420 DK45 DJ253 DM1 DO1 EC593 EG20 SV503 GQ240 ER291 EE372 SZ268 ET251 FK500 FO298 FJ679 FR33 GF594 PF689 GA241 GM220 GE995 DE49 GH233 GI350 GR30 GL299 GD1 GU1 GT502 GG44 GN224 GW245 GY592 HT509 HN504 HK852 HU36 IS354 IN91 ID62 IR98 IQ964 IE353 IM44 IL972 JM1 JP81 JE44 JO962 KZ7 KE254 KI686 XK383 KW965 KG996 LA856 LV371 LB961 LS266 LR231 LY218 LI423 LT370 LU352 MO853 MG261 MW265 MY60 MV960 ML223 MT356 MH692 MQ596 MR222 MU230 YT262 MX52 FM691 MD373 MC377 MN976 ME382 MS1 MZ258 MM95 NA264 NR674 NP977 NL31 NC687 NZ64 NI505 NE227 NG234 NU683 NF672 KP850 MK389 MP1 OM968 PK92 PW680 PS970 PA507 PG675 PY595 PE51 PH63 PL48 PT351 PR1 QA974 RE262 RO40 RW250 WS685 SM378 ST239 SA966 SN221 RS381 SC248 SL232 SG65 SX1 SK421 SI386 SB677 SO252 ZA27 KR82 SS211 ES34 LK94 BL590 SH290 KN1 LC1 MF590 PM508 VC1 SD249 SR597 SJ47 SE46 CH41 SY963 TW886 TJ992 TZ255 TH66 TL670 TG228 TK690 TO676 TT1 TN216 TR90 TM993 TC1 TV688 VI1 UG256 UA380 AE971 UY598 UZ998 VU678 VA39 VE58 VN84 WF681 EH212 YE967 ZM260 ZW263 AX358 CC61 CX61"
    .split(" ")
    .map((entry) => [entry.slice(0, 2), entry.slice(2)]),
);

/** What people dial in front of a number at home. It's not part of the whole one. Everywhere else, that's a 0. */
const prefixes: Record<string, string> = { BY: "80", HU: "06", KZ: "8", RU: "8", TM: "8" };
/** Here, the 0 at the start belongs to the number. */
const keepsZero = ["IT", "SM", "VA", "BF", "BJ", "CG", "CI"];

/** The whole number, like +491701234567. */
function toNumber(country: string, text: string) {
  const digits = text.replace(/\D/g, "");
  const prefix = codes[country] === "1" ? "1" : keepsZero.includes(country) ? "" : (prefixes[country] ?? "0");
  const rest = prefix && digits.startsWith(prefix) ? digits.slice(prefix.length) : digits;
  return rest && `+${codes[country]}${rest}`;
}

/** Takes a whole number apart. Codes can share their start, and the longest one is right. */
function readNumber(text: string, country: string) {
  const digits = text.replace(/\D/g, "").replace(/^00/, "");
  const [found] = [country, ...Object.keys(codes)]
    .filter((country) => digits.startsWith(codes[country]))
    .sort((a, b) => codes[b].length - codes[a].length);
  if (!found) return;
  // What comes after the code stays the way it is written, like "20 7946 0958".
  const start = new RegExp(`^\\D*(00)?\\D*${[...codes[found]].join("\\D*")}[^\\d(]*`);
  return { country: found, text: text.replace(start, "") };
}

export type PhoneInputProps = FieldProps &
  AccessibleName & {
    /** The country at the start, like "DE". */
    defaultCountry?: string;
    /** A whole number, like "+491701234567". */
    defaultValue?: string;
    /** The number, when you control it with `onValueChange`. */
    value?: string;
    /** Always gets the whole number, without spaces. */
    onValueChange?: (number: string) => void;
    /** Only these countries, like `["DE", "AT", "CH"]`. */
    countries?: readonly string[];
    /** The language of the countries, like "de". */
    locale?: string;
    placeholder?: string;
    /** The words of the country list. Translate them with the rest of your app. */
    countryLabel?: string;
    searchLabel?: string;
    emptyText?: string;
    /** The name the number is sent with, as +491701234567. */
    name?: string;
    /** Checks the whole number. Returns what's wrong with it, like "This number is too short." */
    validate?: TextCheck;
    required?: boolean;
    disabled?: boolean;
  };

/** Takes a phone number the way people write it, and makes one of it that works from everywhere. */
export function PhoneInput({
  defaultCountry = "US",
  defaultValue = "",
  value,
  onValueChange,
  countries = Object.keys(codes),
  locale = "en",
  placeholder,
  countryLabel = "Country",
  searchLabel = "Search",
  emptyText = "Nothing found.",
  label,
  "aria-label": ariaLabel,
  description,
  error,
  validate,
  name,
  required,
  disabled,
  className,
}: PhoneInputProps) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [typed, setTyped] = useState(() => readNumber(value ?? defaultValue, defaultCountry) || { country: defaultCountry, text: "" });
  // Another number from outside replaces what people typed.
  const isOwn = value === undefined || value === toNumber(typed.country, typed.text);
  const { country, text } = isOwn ? typed : readNumber(value, typed.country) || { ...typed, text: "" };

  function change(next: { country: string; text: string }) {
    setTyped(next);
    const number = toNumber(next.country, next.text);
    if (number !== toNumber(country, text)) onValueChange?.(number);
  }

  /** "+44 20 …" says which country it is. */
  function read(next: string) {
    const isWhole = /^\s*(\+|00)/.test(next);
    const found = isWhole && readNumber(next, country);
    return found && countries.includes(found.country) ? found : { country, text: next };
  }

  function paste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData("text");
    if (!/^\s*(\+|00)/.test(pasted)) return;
    event.preventDefault();
    change(read(pasted));
  }

  return (
    <Field
      name={name}
      disabled={disabled}
      description={description}
      error={error}
      validate={validate}
      messagesId={id}
      className={cn("group/phone relative", className)}
    >
      {label != null && (
        <FieldPrimitive.Label id={`${id}-label`} className={labelClassName}>
          {label}
        </FieldPrimitive.Label>
      )}
      <div
        ref={box}
        className={cn(
          "flex h-10 w-full rounded-lg border border-input bg-background text-base text-foreground transition-[border-color,box-shadow] duration-150 sm:text-sm motion-reduce:transition-none",
          "has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/25 has-[input:focus-visible]:outline-hidden",
          "group-data-invalid/phone:border-destructive group-data-invalid/phone:has-[input:focus-visible]:ring-destructive/25",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <CountrySelect
          country={country}
          countries={countries}
          onCountryChange={(country) => change({ country, text })}
          locale={locale}
          labels={{ country: countryLabel, search: searchLabel, empty: emptyText }}
          disabled={disabled}
          box={box}
          input={input}
        />
        <input
          ref={input}
          type="tel"
          aria-label={ariaLabel}
          aria-labelledby={label != null ? `${id}-label` : undefined}
          aria-describedby={`${id}-description ${id}-error`}
          aria-required={required}
          aria-invalid={error ? true : undefined}
          autoComplete="tel"
          placeholder={placeholder}
          value={text}
          onChange={({ target }) => {
            // While people write "+4", nobody knows yet which country it is.
            const found = read(target.value);
            const isDone = found.country !== country || found.text.length > 3;
            change(isDone ? found : { country, text: target.value.replace(/[^\d\s()+/.-]/g, "") });
          }}
          onPaste={paste}
          disabled={disabled}
          className="h-full min-w-0 flex-1 rounded-e-lg bg-transparent px-3 tabular-nums outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
        />
      </div>
      {/* The whole number, which a form sends and checks. Pressing the label ends up here, so it passes the focus on. */}
      <FieldPrimitive.Control
        value={toNumber(country, text)}
        required={required}
        tabIndex={-1}
        aria-hidden
        onFocus={() => input.current?.focus()}
        className="pointer-events-none absolute bottom-0 left-0 size-px opacity-0"
      />
    </Field>
  );
}

interface CountrySelectProps {
  country: string;
  countries: readonly string[];
  onCountryChange: (country: string) => void;
  locale: string;
  labels: { country: string; search: string; empty: string };
  disabled?: boolean;
  box: RefObject<HTMLDivElement | null>;
  input: RefObject<HTMLInputElement | null>;
}

function CountrySelect({ country, countries, onCountryChange, locale, labels, disabled, box, input }: CountrySelectProps) {
  const [query, setQuery] = useState("");
  const names = new Intl.DisplayNames(locale, { type: "region" });
  const options = countries
    .map((value) => ({ value, label: names.of(value) ?? value, keywords: `${value} +${codes[value]} ${codes[value]}` }))
    .sort((a, b) => a.label.localeCompare(b.label, locale));

  return (
    // A field of its own, so that it doesn't mix with the number.
    <FieldPrimitive.Root disabled={disabled} className="contents">
      <SelectPrimitive.FilterProvider
        // The countries are searched below, together with their codes.
        filter={null}
        value={query}
        onValueChange={setQuery}
        autoHighlight
      >
        <SelectPrimitive.Root
          items={options}
          value={country}
          onValueChange={(next) => next && onCountryChange(next)}
          // After the country comes the number.
          onOpenChangeComplete={(open) => !open && input.current?.focus()}
        >
          <SelectPrimitive.Trigger
            aria-label={`${labels.country}: ${names.of(country)}, +${codes[country]}`}
            className="group/country flex shrink-0 cursor-pointer items-center gap-1.5 rounded-s-lg border-e border-input ps-3 pe-2 tabular-nums transition-colors select-none focus-visible:outline-hidden hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-disabled:cursor-not-allowed data-popup-open:bg-accent motion-reduce:transition-none"
          >
            <span className="font-medium">{country}</span>
            <span className="text-muted-foreground">+{codes[country]}</span>
            <SelectPrimitive.Icon className="text-muted-foreground transition-transform duration-200 group-data-popup-open/country:rotate-180 motion-reduce:transition-none">
              <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-4">
                <path d="m4.5 6.25 3.5 3.5 3.5-3.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </SelectPrimitive.Icon>
          </SelectPrimitive.Trigger>
          <SelectPrimitive.Portal>
            <SelectPrimitive.Positioner
              anchor={box}
              align="start"
              sideOffset={6}
              alignItemWithTrigger={false}
              className="z-50 outline-none"
            >
              <SelectPrimitive.Popup
                className={cn(
                  "flex max-h-[min(20rem,var(--available-height))] w-(--anchor-width) min-w-72 max-w-(--available-width) origin-(--transform-origin) flex-col overflow-clip rounded-xl border border-border bg-popover text-popover-foreground shadow-lg outline-none",
                  "transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none",
                )}
              >
                <div className="relative shrink-0 border-b border-border">
                  <svg
                    aria-hidden
                    viewBox="0 0 16 16"
                    fill="none"
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                  >
                    <path d="m10.5 10.5 3 3M12 7A5 5 0 1 1 2 7a5 5 0 0 1 10 0Z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                  </svg>
                  <SelectPrimitive.Input
                    aria-label={labels.search}
                    placeholder={labels.search}
                    className="h-11 w-full bg-transparent pr-3.5 pl-10 text-base outline-none placeholder:text-muted-foreground sm:text-sm"
                  />
                </div>
                <SelectPrimitive.Empty className="px-3.5 py-3 text-sm text-pretty text-muted-foreground empty:hidden">
                  {labels.empty}
                </SelectPrimitive.Empty>
                <SelectPrimitive.List className={cn(scrollClassName, "min-h-0 scroll-py-1 overscroll-contain p-1 empty:hidden")}>
                  {search(options, query).map(({ value, label }) => (
                    <SelectPrimitive.Item
                      key={value}
                      value={value}
                      label={label}
                      className="flex min-h-9 cursor-pointer items-center justify-between gap-4 rounded-md px-2.5 py-1.5 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:outline-hidden data-highlighted:-outline-offset-2 data-selected:bg-primary data-selected:text-primary-foreground data-selected:forced-color-adjust-none forced-colors:data-selected:bg-[Highlight] forced-colors:data-selected:text-[HighlightText]"
                    >
                      <SelectPrimitive.ItemText className="min-w-0 truncate">{label}</SelectPrimitive.ItemText>
                      <span className="shrink-0 tabular-nums opacity-65">+{codes[value]}</span>
                    </SelectPrimitive.Item>
                  ))}
                </SelectPrimitive.List>
              </SelectPrimitive.Popup>
            </SelectPrimitive.Positioner>
          </SelectPrimitive.Portal>
        </SelectPrimitive.Root>
      </SelectPrimitive.FilterProvider>
    </FieldPrimitive.Root>
  );
}
