---
name: frontend-build-ui
description: Build or change anything the user sees in this app, such as a page, a form, a list, a dialog, styling or a shared component. Looks up the existing components before any markup is written, so they are reused instead of rebuilt.
---

# Build UI

1. Before editing any file, read `COMPONENTS.md`: it lists every shared component
   and says when to use it. Then find the components that a single feature has
   kept to itself:

   ```sh
   git grep --untracked -nE '^(export )?function [A-Z]' -- src/features
   ```

   Open the file of each one that fits, to see its props.
   `src/app/ComponentsPage.tsx` has examples of the shared ones.

2. For each piece of the UI take the first of these that fits:
   - an existing component, with the props it has
   - an existing component with one more prop or variant, when that alone covers
     the difference: another look, or a part that can be left out
   - a component of another feature. If it shows that feature's data, import it
     from there. Otherwise move the part you both need to
     `src/components/` and use it in both places
   - a shadcn primitive: `yes n | pnpm dlx shadcn@latest add <name>`, which keeps
     the files you already have. If the new file imports `cn` from the package
     `cn`, import it from `@/lib/utils` instead and `pnpm remove cn`
   - a new component in `src/features/<feature>/`

   Don't copy a component to change one thing in it. Write a second one when the
   two differ in structure or behaviour, so that sharing would take several props
   that only one caller uses.

3. In a page, use Tailwind for layout (`flex`, `grid`, `gap-*`). Colours, type
   and borders come from components, or from the theme's tokens
   (`text-muted-foreground`) where no component fits. A page that loads data
   shows, for a query:
   - `isPending`: `LoadingState`
   - `isLoadingError`: `ErrorState`, with `onRetry={() => void refetch()}`
   - loaded, but empty: `EmptyState`
   - `isRefetchError`, or `isError` in an infinite list: `StaleNotice` above or
     below the old data

4. When you add or change a component in `src/components/`:
   - start its file with a `/** … */` comment that says when to use it and what
     to use instead, then run `pnpm run list-components`
   - show it on `src/app/ComponentsPage.tsx` in each state that looks different,
     with nothing from `src/features/`. The page exists only in development
     (`/dev/components`), so its texts are plain strings, not translation keys

5. End your reply with the components you reused, the ones you added, and for each
   added one why nothing existing fitted.

Done when, after `pnpm run format`, these pass: `pnpm run typecheck`,
`pnpm run lint`, `pnpm run check-agents`, `pnpm run test` and, if you touched
`src/components/` or the theme, `pnpm exec playwright test e2e/components.spec.ts`,
which checks the page's accessibility in light and dark mode
(`pnpm exec playwright install chromium` once).
