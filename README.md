# aladdinmhir/Bloopy-ui

Accessible React components, charts and blocks that you copy into your project and make your own. Built on [Base UI](https://base-ui.com) and [Tailwind CSS](https://tailwindcss.com). **Free and open source.**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/hero-dark.png">
  <img alt="A sign-in form, a pie chart, a slider, switches and other components, with five small characters looking over the edges" src=".github/hero-light.png">
</picture>

## Get started

You need a React project with Tailwind CSS v4. If it has no `components.json` yet, run this once:

```bash
npx shadcn@latest init -d
```

Then add what you need. The code lands in your project, and it's yours to change.

```bash
npx shadcn@latest add aladdinmhir/Bloopy-ui/input
```

```tsx
import { Input } from "@/components/ui/input"

export function WorkEmail() {
  return <Input label="Work email" type="email" name="email" autoComplete="email" />
}
```

Want our colors and corners too? Add the theme. Without it, everything uses the colors your project already has.

```bash
npx shadcn@latest add aladdinmhir/Bloopy-ui/theme
```

> [!TIP]
> Already using shadcn/ui? Some files have the same name, like `button` and `dialog`. The command asks before it replaces one. To keep both, give ours a folder of their own, like `--path src/components/ours`. Then replace `@/components/ui/` with `@/components/ours/` in that folder, so that our files don't pick up shadcn's.

## What's inside

Every name leads to its code. The name of the file is also the name you install: `date-picker.tsx` is `aladdinmhir/Bloopy-ui/date-picker`.

| Kind | What you get |
| --- | --- |
| **Actions** | [Action bar](./src/ui/action-bar.tsx) · [Button](./src/ui/button.tsx) · [Button group](./src/ui/button-group.tsx) · [Command menu](./src/ui/command-menu.tsx) · [Context menu](./src/ui/context-menu.tsx) · [Copy button](./src/ui/copy-button.tsx) · [Hold button](./src/ui/hold-button.tsx) · [Menu](./src/ui/menu.tsx) · [Sortable list](./src/ui/sortable-list.tsx) |
| **Forms** | [Autocomplete](./src/ui/autocomplete.tsx) · [Checkbox](./src/ui/checkbox.tsx) · [Code input](./src/ui/code-input.tsx) · [Color picker](./src/ui/color-picker.tsx) · [Date picker](./src/ui/date-picker.tsx) · [File upload](./src/ui/file-upload.tsx) · [Inline edit](./src/ui/inline-edit.tsx) · [Input](./src/ui/input.tsx) · [Multi-select](./src/ui/multi-select.tsx) · [Number input](./src/ui/number-input.tsx) · [Password input](./src/ui/password-input.tsx) · [Phone input](./src/ui/phone-input.tsx) · [Radio group](./src/ui/radio-group.tsx) · [Rating](./src/ui/rating.tsx) · [Search input](./src/ui/search-input.tsx) · [Search select](./src/ui/search-select.tsx) · [Select](./src/ui/select.tsx) · [Slider](./src/ui/slider.tsx) · [Switch](./src/ui/switch.tsx) · [Tag input](./src/ui/tag-input.tsx) · [Textarea](./src/ui/textarea.tsx) · [Time picker](./src/ui/time-picker.tsx) · [Toggle group](./src/ui/toggle-group.tsx) |
| **Navigation** | [Breadcrumbs](./src/ui/breadcrumbs.tsx) · [Navigation menu](./src/ui/navigation-menu.tsx) · [Pagination](./src/ui/pagination.tsx) · [Sidebar](./src/ui/sidebar.tsx) · [Stepper](./src/ui/stepper.tsx) · [Tabs](./src/ui/tabs.tsx) · [Tree](./src/ui/tree.tsx) |
| **Overlays** | [Dialog](./src/ui/dialog.tsx) · [Drawer](./src/ui/drawer.tsx) · [Popover](./src/ui/popover.tsx) · [Tooltip](./src/ui/tooltip.tsx) |
| **Feedback** | [Alert](./src/ui/alert.tsx) · [Empty state](./src/ui/empty-state.tsx) · [Meter](./src/ui/meter.tsx) · [Progress](./src/ui/progress.tsx) · [Progress ring](./src/ui/progress-ring.tsx) · [Skeleton](./src/ui/skeleton.tsx) · [Toast](./src/ui/toast.tsx) |
| **Content** | [Accordion](./src/ui/accordion.tsx) · [Avatar](./src/ui/avatar.tsx) · [Badge](./src/ui/badge.tsx) · [Card](./src/ui/card.tsx) · [Carousel](./src/ui/carousel.tsx) · [Image compare](./src/ui/image-compare.tsx) · [QR code](./src/ui/qr-code.tsx) · [Resizable](./src/ui/resizable.tsx) · [Stat](./src/ui/stat.tsx) · [Table](./src/ui/table.tsx) · [Timeline](./src/ui/timeline.tsx) |
| **Charts** | [Contribution graph](./src/ui/contribution-graph.tsx) · [Pie chart](./src/ui/pie-chart.tsx) · [Stacked area chart](./src/ui/stacked-area-chart.tsx) |
| **Blocks** | [Login form](./src/blocks/login-form.tsx) · [Sign-up form](./src/blocks/signup-form.tsx) |

Each one has a complete example in [`src/examples`](./src/examples) or [`src/blocks/examples`](./src/blocks/examples).

## Works with your coding agent

Every component comes with notes: when to use it, when not to, the rules to follow, and how it works with a keyboard and a screen reader. They are in [`registry.json`](./registry.json), and your agent can read them for any component:

```bash
npx shadcn@latest view aladdinmhir/Bloopy-ui/button
```

## Contributing

Please read the [contributing guide](./CONTRIBUTING.md).

## License

Licensed under the [MIT license](./LICENSE.md).
