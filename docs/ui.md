# UI Coding Standards

These standards apply to all UI code throughout the project.

## Components: shadcn/ui only

- **Only shadcn/ui components may be used to build the UI.**
- **Absolutely no custom components may be created.** Do not write bespoke
  components (wrappers, composites, "helper" components, or one-off widgets),
  whether in `src/components`, alongside a page, or inline in a file.
- If you need UI that doesn't exist yet, add the matching shadcn component
  (`npx shadcn@latest add <component>`) and use it as generated. Compose pages
  directly from shadcn components and Tailwind utility classes.
- Components generated into `src/components/ui/` by the shadcn CLI are the
  only components that live in the project. Don't hand-edit them to add new
  behaviour or create variants of your own.
- **Exception:** a thin client component is allowed when a shadcn component
  needs browser-side interactivity that a Server Component cannot provide
  (e.g. a date picker composing shadcn `Popover` + `Calendar` with an `onSelect`
  handler). It must be built only from shadcn components, contain no data
  fetching, and stay as small as possible.
- Raw HTML elements (`<main>`, `<h1>`, `<ul>`, etc.) may be used for page
  structure, but any interactive or visual control (buttons, inputs, date
  pickers, cards, dialogs, etc.) must come from shadcn.

## Date formatting: date-fns

- All date formatting must be done with [`date-fns`](https://date-fns.org/).
  Do not use `toLocaleDateString`, `Intl.DateTimeFormat`, `toISOString().slice`,
  or manual string building for display.
- Dates are displayed in the format `1st Sep 2026`: ordinal day, abbreviated
  month, four-digit year.

```ts
import { format } from "date-fns";

format(date, "do MMM yyyy"); // 1st Sep 2026, 2nd Sep 2026, 23rd Sep 2026
```
