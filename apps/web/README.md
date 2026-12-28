# HaciendaCSV web

Frontend for HaciendaCSV, a filing tool for accountants in El Salvador. Built with TanStack Start, React 19, TanStack Query, and Tailwind CSS v4.

## Run locally

```bash
pnpm install
pnpm dev
```

The app runs on port 3000 and talks to the API at `VITE_API_URL` (defaults to `http://localhost:5184`, see `.env.example`).

## Scripts

```bash
pnpm dev      # start the dev server
pnpm build    # production build (Nitro SSR)
pnpm test     # vitest
pnpm lint     # eslint
pnpm check    # prettier --write and eslint --fix
```

## Structure

- `src/routes/` file-based routes. `/login`, `/registro`, `/clientes`, `/clientes/$clientId`, `/clientes/$clientId/periodos/$periodId/cargas`.
- `src/components/ui/` shared primitives: Button, Field (Input, Select, Textarea), Notice, StatusChip, Skeleton, EmptyState, Breadcrumb, PageHeader, Icon (`Icon`, `IconWell`), Chip, Surface (`Panel`, `List`, `MetricTile`, `PageStack`).
- `src/styles.css` design tokens. Light and dark values live as CSS variables and are mapped into Tailwind through `@theme inline`. Spacing, padding, border, elevation, type, and icon locks are documented at the top of that file, and `src/design-system.test.ts` enforces them.
- `src/i18n/messages.ts` all visible copy (Spanish).
- `src/lib/api-client.ts` typed API client with token refresh.

## Design rules in short

- One accent (`--accent`, brand green). Neutrals come from the same warm family.
- Shape lock: controls 8px, containers 16px, nav links and status chips are pills.
- Spacing lock: 4px grid. Page gutter 16/24, page stack 32, panel padding 20/24, rows and compact tiles 16×12.
- Border lock: 1px only. `--line` for static containers, `--line-strong` for controls. Dashed means "drop files here" and nothing else. Accent, warning, or danger marks the current or blocking state.
- Elevation lock: static panels are border-only. Interactive tiles, sticky bars, dialogs, and error cards use `shadow-raised`.
- Type lock: `display` 30, `page` 24/28, `brand` 20, `section` 18, `body` 16, `ui` 14, `meta` 12, used as `text-ui` and so on. Tailwind's default sizes are removed. Sentence case, never uppercase.
- Icon lock: Lucide through `<Icon>`, which owns size and stroke. `control` 16/2, `chip` 14/2, `decorative` 16/1.75, `feature` 20/1.75. Wells use the control radius.
- Fonts are self-hosted through Fontsource: Bitter for the wordmark and page titles, Source Sans 3 for everything else.
- Every async view has loading, empty, error, and success states.
- Motion is CSS only and collapses under `prefers-reduced-motion`.
