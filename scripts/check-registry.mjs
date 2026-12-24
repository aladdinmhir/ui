// Finds what `shadcn registry validate` can't: a file that an item needs but doesn't list, a package
// that is missing from its dependencies, a component without an example, and files nobody can install.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { posix } from "node:path";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const { items } = JSON.parse(read("registry.json"));

/** Where an import leads: one of our files, a package, or nothing for React, which every project has. */
function resolve(from, name) {
  if (name.startsWith("@/components/ui/")) return { file: `src/ui/${name.slice(16)}.tsx` };
  if (name.startsWith("@/components/")) return { file: `src/blocks/${name.slice(13)}.tsx` };
  if (name.startsWith(".")) return { file: `${posix.join(posix.dirname(from), name)}.tsx` };
  if (/^react(-dom)?(\/|$)/.test(name)) return {};
  return { package: name.split("/").slice(0, name.startsWith("@") ? 2 : 1).join("/") };
}

const problems = [];
const installable = new Set();

for (const { name, type, files = [], dependencies = [] } of items) {
  if (type === "registry:theme") continue;

  const example = type === "registry:block" ? `src/blocks/examples/${name}.tsx` : `src/examples/${name}.tsx`;
  if (!existsSync(new URL(example, root))) problems.push(`${name} has no example. Add ${example}.`);

  const paths = files.map(({ path }) => path);
  const packages = dependencies.map((dependency) => dependency.replace(/(?<=.)@.*/, ""));
  for (const path of paths) {
    installable.add(path);
    for (const [, from] of read(path).matchAll(/from "([^"]+)"/g)) {
      const needs = resolve(path, from);
      if (needs.file && !paths.includes(needs.file)) problems.push(`${name} needs ${needs.file} in its files.`);
      if (needs.package && !packages.includes(needs.package)) {
        problems.push(`${name} needs ${needs.package} in its dependencies.`);
      }
    }
  }
}

for (const folder of ["src/ui", "src/blocks"]) {
  for (const file of readdirSync(new URL(folder, root))) {
    const path = `${folder}/${file}`;
    if (file.endsWith(".tsx") && !installable.has(path)) problems.push(`Nothing in registry.json installs ${path}.`);
  }
}

if (problems.length) {
  console.error([...new Set(problems)].join("\n"));
  process.exit(1);
}
console.log(`${items.length} items, and every one has all it needs.`);
