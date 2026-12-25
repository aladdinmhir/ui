import type { ReactNode, Ref } from "react";
import { cn } from "cn";

/** From the weakest to the strongest. */
const levels = ["L", "M", "Q", "H"] as const;
export type QRCodeLevel = (typeof levels)[number];

export interface QRCodeProps {
  /** What it holds, like a link. The shorter it is, the easier it is to scan. */
  value: string;
  /** Says where it leads, for people who can't see it. */
  label: string;
  /** Your logo, as an `<svg>` with its own colors. It sits in the middle, and the code still works. */
  children?: ReactNode;
  /**
   * How much of it can be dirty or torn: 7% with "L", 15% with "M", 25% with "Q" and 30% with "H".
   * With a logo it's always "H".
   */
  level?: QRCodeLevel;
  shape?: "round" | "square";
  /** It has to stay dark, or cameras can't tell it from the white. */
  color?: string;
  /** Shown when the text is too long. A code holds up to 2,331 letters with "M". */
  tooLongText?: ReactNode;
  /** The drawing, for `saveQRCode`. */
  ref?: Ref<SVGSVGElement>;
  /** Its size, like "w-64". */
  className?: string;
}

/**
 * A code that phones can scan. Put the link next to it as well, because nobody can scan their own
 * screen.
 */
export function QRCode({
  value,
  label,
  children,
  level = "M",
  shape = "round",
  color = "#000",
  tooLongText = "This text is too long for a QR code.",
  ref,
  className,
}: QRCodeProps) {
  const hasLogo = children != null && children !== false;
  // Smaller ones don't have enough room around a logo.
  const squares = makeSquares(value, hasLogo ? "H" : level, hasLogo ? 3 : 1);
  if (!squares) return <p className={cn("text-sm text-muted-foreground", className)}>{tooLongText}</p>;

  const size = squares.length;
  const isRound = shape === "round";
  /**
   * How many squares make room for the logo, on each side. In every size that's less than two thirds
   * of what the code can repair, so there's something left for dirt.
   */
  const gap = hasLogo ? Math.floor(size * 0.11) * 2 + 1 : 0;
  const isInGap = (place: number) => Math.abs(place - (size - 1) / 2) < gap / 2;
  /** The big targets in three of the corners are drawn on their own. */
  const isInTarget = (x: number, y: number) => (x < 7 || x > size - 8) && y < 7 || (x < 7 && y > size - 8);

  return (
    <svg
      ref={ref}
      role="img"
      aria-label={label}
      // Cameras need this white edge to find it.
      viewBox={`-4 -4 ${size + 8} ${size + 8}`}
      className={cn("aspect-square h-auto w-48 max-w-full rounded-xl", className)}
    >
      {/* It's white in dark mode too. Many cameras can't read a code that is white on black. */}
      <rect x="-4" y="-4" width={size + 8} height={size + 8} fill="#fff" />
      <path
        fill={color}
        d={drawSquares((x, y) => squares[y]?.[x] && !isInTarget(x, y) && !(isInGap(x) && isInGap(y)), size, isRound)}
      />
      {[
        [0, 0],
        [size - 7, 0],
        [0, size - 7],
      ].map(([x, y]) => (
        <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
          <rect x="0.5" y="0.5" width="6" height="6" rx={isRound ? 1.75 : 0} fill="none" stroke={color} />
          <rect x="2" y="2" width="3" height="3" rx={isRound ? 1 : 0} fill={color} />
        </g>
      ))}
      {hasLogo && (
        <svg x={(size - gap + 1) / 2} y={(size - gap + 1) / 2} width={gap - 1} height={gap - 1}>
          {children}
        </svg>
      )}
    </svg>
  );
}

/** Saves the code as a picture that is big enough to print. */
export async function saveQRCode(code: SVGSVGElement, name = "qr-code.png", size = 1200) {
  const copy = code.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("width", `${size}`);
  copy.setAttribute("height", `${size}`);
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  await image.decode();
  const canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
  canvas.getContext("2d")!.drawImage(image, 0, 0, size, size);
  Object.assign(document.createElement("a"), { href: canvas.toDataURL("image/png"), download: name }).click();
}

/** Draws all dark squares as one shape. Squares that touch grow together, and their free corners are round. */
function drawSquares(isDark: (x: number, y: number) => boolean | undefined, size: number, isRound: boolean) {
  let path = "";
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!isDark(x, y)) continue;
      const from = x;
      while (isDark(x + 1, y)) x++;
      // Each row of squares is one piece. These are its corners, from the top left on, like a clock.
      const [a, b, c, d] = [isDark(from, y - 1), isDark(x, y - 1), isDark(x, y + 1), isDark(from, y + 1)].map(
        (isTaken) => (isRound && !isTaken ? 0.5 : 0),
      );
      const bend = (radius: number, end: string) => (radius ? `a.5.5 0 0 1 ${end}` : "");
      path += `M${from + a} ${y}H${x + 1 - b}${bend(b, ".5.5")}V${y + 1 - c}${bend(c, "-.5.5")}H${from + d}${bend(d, "-.5-.5")}V${y + a}${bend(a, ".5-.5")}z`;
    }
  }
  return path;
}

// How a code is made. The steps and the numbers come from its standard, ISO/IEC 18004.

/** For each of the 40 sizes: how many bytes a part gets to repair itself with. */
const repairBytes: Record<QRCodeLevel, number[]> = {
  L: [7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  M: [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  Q: [13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  H: [17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
};

/** For each of the 40 sizes: how many parts the text is cut into. */
const partCounts: Record<QRCodeLevel, number[]> = {
  L: [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  M: [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  Q: [1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  H: [1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
};

/** Patterns that swap light and dark. One of them always leaves few big blocks and long lines. */
const patterns: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

/** How many small targets there are from one side to the other. The first size has none. */
const targetsIn = (version: number) => (version === 1 ? 0 : Math.floor(version / 7) + 2);

/** How many bytes fit, together with the ones for repairs. */
function bytesIn(version: number) {
  const targets = targetsIn(version);
  const squares = (16 * version + 128) * version + 64;
  return Math.floor((squares - (targets && (25 * targets - 10) * targets - 55) - (version < 7 ? 0 : 36)) / 8);
}

/** Every row from the top, with `true` for dark. A text that's too long gives nothing. */
export function makeSquares(text: string, level: QRCodeLevel, smallest = 1): boolean[][] | undefined {
  const bytes = [...new TextEncoder().encode(text)];
  const room = (version: number, level: QRCodeLevel) =>
    bytesIn(version) - repairBytes[level][version - 1] * partCounts[level][version - 1];
  /** Before the text comes half a byte that says what it is, and then its length. */
  const lengthBits = (version: number) => (version < 10 ? 8 : 16);
  const fits = (version: number, level: QRCodeLevel) =>
    bytes.length + (4 + lengthBits(version)) / 8 <= room(version, level);

  let version = smallest;
  while (version <= 40 && !fits(version, level)) version++;
  if (version > 40) return undefined;
  // It takes the strongest level that doesn't make it any bigger.
  const strongest = [...levels].reverse().find((level) => fits(version, level))!;

  // 1. The text becomes bytes, and the rest is filled up.
  const inBits = (number: number, length: number) => number.toString(2).padStart(length, "0");
  const bits = `0100${inBits(bytes.length, lengthBits(version))}${bytes.map((byte) => inBits(byte, 8)).join("")}0000`;
  const data = bits.match(/.{8}/g)!.map((byte) => parseInt(byte, 2));
  for (let fill = 0; data.length < room(version, strongest); fill++) data.push(fill % 2 ? 0x11 : 0xec);

  // 2. It's cut into parts, and each gets bytes to repair itself with. The later parts can be one longer.
  const count = partCounts[strongest][version - 1];
  const repair = repairBytes[strongest][version - 1];
  let start = 0;
  const parts = Array.from({ length: count }, (_, i) => {
    const length = Math.floor((bytesIn(version) + i) / count) - repair;
    return data.slice(start, (start += length));
  });
  // They take turns, so that a stain costs each of them a little instead of one of them a lot.
  const takeTurns = (parts: number[][]) => parts.at(-1)!.flatMap((_, i) => parts.flatMap((part) => part[i] ?? []));
  const stream = [...takeTurns(parts), ...takeTurns(parts.map((part) => repairsFor(part, repair)))];

  // 3. What is the same in all codes of this size.
  const size = version * 4 + 17;
  const squares: boolean[][] = Array.from({ length: size }, () => []);
  const target = (centerX: number, centerY: number, reach: number, light: number[]) => {
    for (let y = -reach; y <= reach; y++) {
      for (let x = -reach; x <= reach; x++) {
        if (centerX + x < 0 || centerX + x >= size || !squares[centerY + y]) continue;
        squares[centerY + y][centerX + x] = !light.includes(Math.max(Math.abs(x), Math.abs(y)));
      }
    }
  };
  // Two dotted lines tell cameras how big a square is.
  for (let i = 0; i < size; i++) squares[6][i] = squares[i][6] = i % 2 === 0;
  const targets = targetsIn(version);
  const step = Math.floor((version * 8 + targets * 3 + 5) / (targets * 4 - 4)) * 2;
  const places = Array.from({ length: targets }, (_, i) => (i ? size - 7 - (targets - 1 - i) * step : 6));
  for (const x of places) {
    for (const y of places) {
      // Three of the corners have a big one instead.
      if ((x > 6 && y > 6) || (x > 6 && x < size - 7) || (y > 6 && y < size - 7)) target(x, y, 2, [1]);
    }
  }
  for (const [x, y] of [[3, 3], [size - 4, 3], [3, size - 4]]) target(x, y, 4, [2, 4]);
  // Big ones say which size they are.
  if (version > 6) {
    const note = withCheck(version, 12, 0x1f25);
    for (let i = 0; i < 18; i++) {
      const [x, y] = [size - 11 + (i % 3), Math.floor(i / 3)];
      squares[y][x] = squares[x][y] = ((note >> i) & 1) === 1;
    }
  }
  /** Twice, next to the big targets, it says how to read all the rest. */
  const describe = (pattern: number) => {
    const note = withCheck(([1, 0, 3, 2][levels.indexOf(strongest)] << 3) | pattern, 10, 0x537) ^ 0x5412;
    for (let i = 0; i < 15; i++) {
      const isDark = ((note >> i) & 1) === 1;
      if (i < 8) squares[i < 6 ? i : i + 1][8] = squares[8][size - 1 - i] = isDark;
      else squares[8][i < 9 ? 7 : 14 - i] = squares[size - 15 + i][8] = isDark;
    }
    squares[size - 8][8] = true;
  };
  describe(0);

  // 4. The bytes fill what's still empty, two columns at a time, up and down again.
  const free: { x: number; y: number; bit: boolean }[] = [];
  for (let right = size - 1; right > 0; right -= 2) {
    // The dotted line is in the way.
    if (right === 6) right--;
    for (let i = 0; i < size; i++) {
      const y = (right + 1) & 2 ? i : size - 1 - i;
      for (const x of [right, right - 1]) {
        if (squares[y][x] !== undefined) continue;
        free.push({ x, y, bit: ((stream[free.length >> 3] >> (7 - (free.length & 7))) & 1) === 1 });
      }
    }
  }

  // 5. The pattern that makes it easiest to read wins.
  const paint = (pattern: number) => {
    for (const { x, y, bit } of free) squares[y][x] = bit !== patterns[pattern](x, y);
    describe(pattern);
  };
  const scores = patterns.map((_, pattern) => {
    paint(pattern);
    return troubleIn(squares);
  });
  paint(scores.indexOf(Math.min(...scores)));
  return squares;
}

/** Adds a few bits to a number, which show whether it was read right. */
function withCheck(number: number, length: number, divisor: number) {
  let rest = number;
  for (let i = 0; i < length; i++) rest = (rest << 1) ^ ((rest >> (length - 1)) * divisor);
  return (number << length) | rest;
}

/** Multiplies two bytes so that the result is a byte again. */
function times(a: number, b: number) {
  let result = 0;
  for (let bit = 7; bit >= 0; bit--) {
    result = (result << 1) ^ ((result >> 7) * 0x11d);
    if ((b >> bit) & 1) result ^= a;
  }
  return result;
}

/** The bytes that bring back what a camera can't read (Reed-Solomon). */
function repairsFor(data: number[], count: number) {
  const divisor: number[] = Array(count).fill(0);
  divisor[count - 1] = 1;
  for (let i = 0, root = 1; i < count; i++, root = times(root, 2)) {
    for (let j = 0; j < count; j++) divisor[j] = times(divisor[j], root) ^ (divisor[j + 1] ?? 0);
  }
  return data.reduce<number[]>((rest, byte) => {
    const factor = byte ^ rest[0];
    return divisor.map((number, i) => times(number, factor) ^ (rest[i + 1] ?? 0));
  }, Array(count).fill(0));
}

/** How hard a code is to read: long lines, big blocks, false targets, and far more light than dark. */
function troubleIn(squares: boolean[][]) {
  const inText = (row: boolean[]) => row.map(Number).join("");
  const rows = squares.map(inText);
  const columns = squares.map((_, x) => inText(squares.map((row) => row[x])));
  let trouble = 0;
  for (const line of [...rows, ...columns]) {
    for (const { length } of line.match(/0{5,}|1{5,}/g) ?? []) trouble += length - 2;
    trouble += 40 * (line.match(/(?=10111010000|00001011101)/g)?.length ?? 0);
  }
  for (let y = 1; y < squares.length; y++) {
    for (let x = 1; x < squares.length; x++) {
      const isDark = squares[y][x];
      if (squares[y][x - 1] === isDark && squares[y - 1][x] === isDark && squares[y - 1][x - 1] === isDark) trouble += 3;
    }
  }
  const darkShare = squares.flat().filter(Boolean).length / squares.length ** 2;
  return trouble + Math.floor(Math.abs(darkShare * 20 - 10)) * 10;
}
