import { SearchSelect } from "@/components/ui/search-select";

export default function SearchSelectExample() {
  return (
    <SearchSelect
      label="Airport"
      description="Try “Munich” or “JFK”."
      name="airport"
      placeholder="Where do you start?"
      searchLabel="Search for a city or a code"
      options={[
        { value: "AMS", label: "Amsterdam", hint: "AMS", keywords: "AMS Schiphol" },
        { value: "BER", label: "Berlin", hint: "BER", keywords: "BER Brandenburg" },
        { value: "CPH", label: "Copenhagen", hint: "CPH", keywords: "CPH København Kastrup" },
        { value: "LIS", label: "Lisbon", hint: "LIS", keywords: "LIS Lisboa" },
        { value: "LHR", label: "London", hint: "LHR", keywords: "LHR Heathrow" },
        { value: "MAD", label: "Madrid", hint: "MAD", keywords: "MAD Barajas" },
        { value: "MUC", label: "München", hint: "MUC", keywords: "MUC Munich" },
        { value: "JFK", label: "New York", hint: "JFK", keywords: "JFK NYC Kennedy" },
        { value: "CDG", label: "Paris", hint: "CDG", keywords: "CDG Charles de Gaulle" },
        { value: "GRU", label: "São Paulo", hint: "GRU", keywords: "GRU Guarulhos" },
        { value: "HND", label: "Tokyo", hint: "HND", keywords: "HND Haneda" },
        { value: "VIE", label: "Vienna", hint: "VIE", keywords: "VIE Wien" },
      ]}
    />
  );
}
