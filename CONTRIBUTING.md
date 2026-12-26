# Contributing

Thanks for helping out. Before you start on something bigger, please look through the open issues and pull requests, or [open an issue](https://github.com/aladdinmhir/Bloopy-ui/issues/new/choose) first. That way nobody does the same work twice.

## Set it up

You need Node.js 22 or newer.

```bash
git clone https://github.com/your-username/Bloopy-ui.git
cd Bloopy-ui
npm install
npm run dev
```

The preview opens at http://localhost:5180. It shows every component, chart and block, in light and dark.

| Command | What it does |
| --- | --- |
| `npm run dev` | Opens the preview |
| `npm run typecheck` | Checks the types |
| `npm run check:registry` | Checks that everything in the catalog can be installed |
| `npm run check` | Runs both, and builds the preview. GitHub runs it on every pull request |

## Where things are

| Path | What it is |
| --- | --- |
| `src/ui` | The components and charts. This is the code people get |
| `src/examples` | One complete example for each of them |
| `src/blocks` | Bigger pieces made from the components, with their examples |
| `registry.json` | The catalog. It lists the files of each item, and the notes for coding agents |
| `preview-app` | The preview |

## Add a component

1. Write it in `src/ui/<name>.tsx`. Put a comment on each prop that needs explaining.
2. Add a complete example in `src/examples/<name>.tsx`. The preview shows it by itself.
3. Add an item to `registry.json`, with `whenToUse`, `whenNotToUse`, `rules` and `accessibility`. List every file it imports, because people get exactly those.
4. Run `npm run check`.

A chart is a component too. Give it the category `charts`, and build it from `src/ui/chart-parts.tsx`.

A block goes into `src/blocks/<name>.tsx`, with its example in `src/blocks/examples/<name>.tsx` and the type `registry:block`.

## What we look for

- **It works for everyone.** Try it with only the keyboard, and with less motion switched on. Never let a color be the only thing that tells two things apart.
- **It works everywhere.** Look at it in light, in dark, on a phone, and in high contrast mode. In Chrome's developer tools, that's under Rendering, with `forced-colors` set to active.
- **It takes the colors of the project.** Use names like `bg-primary` and `text-muted-foreground`, not fixed colors.
- **It has our look.** Nothing falls back to the browser's plain controls:

| The browser's | Ours |
| --- | --- |
| `<select>` | `Select`, or `SearchSelect` for long lists |
| Checkbox and radio inputs | `Checkbox`, `Switch` and `RadioGroup` |
| Date and time inputs | `DatePicker`, `DateRangePicker` and `TimePicker` |
| Color and search inputs | `ColorPicker` and `SearchInput` |
| Number and range inputs | `NumberInput` and `Slider` |
| File inputs | `FileUpload` |
| `<datalist>` | `Autocomplete` |
| `<progress>` and `<meter>` | `Progress` or `ProgressRing`, and `Meter` |
| `<details>` | `Accordion` |
| `<dialog>` and `alert()` | `Dialog`, `Drawer`, `Alert` and `toast()` |
| `title` for a hint | `Tooltip` |
| Scroll bars | `scrollClassName` on whatever scrolls |

## Send it in

1. Make a branch: `git checkout -b my-change`.
2. Keep each pull request to one thing, and say what it changes and why. For anything people can see, add a picture.
3. Everything you send in is published under the [MIT license](./LICENSE.md).

Found a security problem? Please follow [SECURITY.md](./SECURITY.md) instead.
