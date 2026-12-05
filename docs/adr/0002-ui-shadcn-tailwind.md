# ADR 0002 — UI components: shadcn/ui on Tailwind CSS and React Aria

- Status: Accepted
- Date: 2026-12-05

## Context

Up to M1 task 6 the frontend had no styling system: plain elements and one component CSS file. The roadmap adds
forms, dialogs, tables and menus (auth, missions, flight history), which need consistent styling and accessible
behaviour (keyboard, focus, ARIA). The app must run without internet access.

## Decision

1. **shadcn/ui** for UI components. Its CLI copies each component's source into `frontend/src/components/ui/`;
   the code is ours to change, not a versioned dependency.
2. **Tailwind CSS v4** (`@tailwindcss/vite`) for styling; theme colours and radius are CSS variables in
   `frontend/src/index.css`.
3. **React Aria** (`react-aria-components`) as the behaviour layer under the components (`--base aria`), from the
   preset chosen on shadcn/create (`components.json`: style `aria-sera`, base colour `olive`, Remix icons).
4. **`@/` import alias** → `frontend/src/`, configured in `tsconfig.json`, `tsconfig.app.json` and `vite.config.ts`.
5. Generated files under `src/components/ui/` are formatted with Prettier and exempt from the
   `react/only-export-components` lint rule (they export variant helpers next to components).

## Consequences

- New UI is built from `src/components/ui/` and Tailwind classes; no per-component CSS files.
- Component updates are not automatic: re-running `shadcn add` overwrites local edits, so changes to generated
  files are reviewed like our own code.
- No runtime network access: Tailwind runs at build time, the Inter font is bundled from
  `@fontsource-variable/inter`. The CLI fetches the preset and components only while developing.
- In Vitest (jsdom) no CSS is applied: component tests assert content and attributes, not appearance.
