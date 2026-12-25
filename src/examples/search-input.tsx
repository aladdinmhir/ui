"use client";

import { useState } from "react";
import { SearchInput } from "@/components/ui/search-input";

const recipes = ["Apple pie", "Banana bread", "Carrot soup", "Lentil curry", "Pumpkin soup", "Tomato salad"];

export default function SearchInputExample() {
  const [text, setText] = useState("");
  const found = recipes.filter((recipe) => recipe.toLowerCase().includes(text.trim().toLowerCase()));

  return (
    <div className="flex w-72 max-w-full flex-col gap-3 text-sm">
      <SearchInput
        aria-label="Search the recipes"
        placeholder="Search the recipes"
        hotkey="/"
        value={text}
        onValueChange={setText}
      />
      <ul className="flex min-h-48 flex-col">
        {found.map((recipe) => (
          <li key={recipe} className="flex h-8 items-center px-3">
            {recipe}
          </li>
        ))}
        {!found.length && <li className="px-3 py-1.5 text-muted-foreground">Nothing found.</li>}
      </ul>
    </div>
  );
}
