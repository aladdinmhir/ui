import { Autocomplete } from "@/components/ui/autocomplete";

const cities = [
  { label: "Amsterdam", hint: "Netherlands" },
  { label: "Barcelona", hint: "Spain" },
  { label: "Berlin", hint: "Germany" },
  { label: "Bern", hint: "Switzerland" },
  { label: "Cologne", hint: "Germany", keywords: "Köln" },
  { label: "Lisbon", hint: "Portugal", keywords: "Lisboa" },
  { label: "Munich", hint: "Germany", keywords: "München" },
  { label: "Prague", hint: "Czechia", keywords: "Praha" },
  { label: "Vienna", hint: "Austria", keywords: "Wien" },
];

export default function AutocompleteExample() {
  return (
    <Autocomplete
      label="City"
      description="Not in the list? Write it anyway."
      name="city"
      placeholder="Try “Ber”"
      suggestions={cities}
      className="w-72 max-w-full"
    />
  );
}
