---
name: frontend-build-ui
description: Build or change anything the user sees in this app, such as a page, a form, a list, a dialog, styling or a shared component. Looks up the existing components, with their props and examples, before any markup is written, so they are reused instead of rebuilt.
---

# Build UI

Every shared component in `src/components/` has stories in Storybook that say
when to use it and show its props.

1. Before editing any file, look up what exists. None of these needs a running
   Storybook:

   ```sh
   pnpm exec storybook tools docs list
   pnpm exec storybook tools docs show --id <id>
   git grep -nE '^(export )?function [A-Z]' -- src/features
   ```

   The last command finds components that a single feature has kept to itself.
   They have no stories, so read the ones whose name fits.

2. For each piece of the UI take the first of these that fits:
   - an existing component, with the props its docs show
   - a new variant of an existing component, when the difference is visual and
     other pages could use it
   - a component of another feature: move the part you both need to
     `src/components/`, give it stories, and use it in both places
   - a shadcn primitive: `pnpm dlx shadcn@latest add <name>`
   - a new component in `src/features/<feature>/`

   Don't add a prop that only one caller needs: two similar components are
   better than one that serves everybody.

3. In a page, use Tailwind for layout (`flex`, `grid`, `gap-*`). Colours, type
   and borders come from components. A page that loads data uses `LoadingState`,
   `EmptyState`, `ErrorState` and `StaleNotice`; the `frontend-use-api` skill
   says when each applies.

4. When you add or change a component in `src/components/`, read
   `pnpm exec storybook skills write-stories` and write `<name>.stories.tsx` next
   to it. Where that text differs from this skill, this skill wins:
   - only components in `src/components/` get stories; pages are tested with MSW
   - when to use the component, and what to use instead, goes in a doc comment on
     `meta`, not in the component's file. `docs list` shows its first 90
     characters, so both must fit in them
   - stories import the component through `@/components/`, because the docs show
     that import, and use nothing from `src/features/`
   - accessibility violations fail the test; fix them in the component

5. End your reply with the components you reused, the ones you added, and for each
   added one why nothing existing fitted.

Done when, after `pnpm run format`, these pass: `pnpm run typecheck`,
`pnpm run lint`, `pnpm run check-agents`, `pnpm run test`, and
`pnpm run test:stories` if you touched `src/components/`.
