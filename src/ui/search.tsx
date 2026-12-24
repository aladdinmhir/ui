/** Something people can search for. */
export interface Findable {
  label: string;
  /** Other words that find it, like "Munich" for München. */
  keywords?: string;
}

/** These don't lose their accent below. */
const letters: Record<string, string> = { ł: "l", ø: "o", đ: "d", ı: "i", ß: "ss", æ: "ae", œ: "oe" };

/** Lower case and without accents, so "sao" finds "São Paulo". The space in front marks the start of a word. */
const plain = (text = "") =>
  ` ${text.trim().normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[łøđıßæœ]/g, (letter) => letters[letter])}`;

/** Only the words, so "lhr" finds "London (LHR)". */
const wordsOf = (text: string) => text.match(/[\p{L}\p{N}]+/gu) ?? [];

/** Every typed word has to start a word. Exact matches come first, and labels before the other words. */
export function search<Option extends Findable>(options: readonly Option[], query: string) {
  const typed = plain(query);
  if (typed === " ") return options;
  const word = `${typed} `;
  const parts = wordsOf(typed);

  const rank = ({ label, keywords }: Option) => {
    const [name, others] = [`${plain(label)} `, `${plain(keywords)} `];
    const place = [name.includes(word), others.includes(word), name.includes(typed), others.includes(typed)].indexOf(true);
    if (place >= 0 || !parts.length) return place;
    const words = wordsOf(name + others);
    return parts.every((part) => words.some((other) => other.startsWith(part))) ? 4 : -1;
  };

  const found = options
    .map((option) => ({ option, place: rank(option) }))
    .filter(({ place }) => place >= 0)
    .sort((a, b) => a.place - b.place)
    .map(({ option }) => option);
  if (found.length) return found;

  // Better than nothing: the middle of a word. Some languages have no spaces, or put "the" in front of the word.
  return options.filter(({ label, keywords }) => (plain(label) + plain(keywords)).includes(typed.trim()));
}
