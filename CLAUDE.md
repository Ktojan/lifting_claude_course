# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Docs first (MANDATORY)

**ALWAYS refer to the relevant file in the `/docs` directory BEFORE generating any code.** The docs hold this project's coding standards, and they take precedence over general habits or defaults. Read the matching doc first, then write code that follows it. If no doc covers the area you're working on, say so before proceeding.

- `docs/ui.md` — UI standards: shadcn/ui components only (no custom components), and date formatting with date-fns (`1st Sep 2026`). Read this before touching anything UI-related.

- `docs/data-fetching.md` — Data fetching standards: all fetching in Server Components only (no route handlers or client components), DB queries via Drizzle helpers in `/data` (no raw SQL), and users may only access their own data. Read this before writing any data access code.

- `docs/auth.md` — Auth standards: Clerk is the only auth provider, session read server-side with `auth()`, every protected page/action checks `userId` before touching data. Read this before writing anything auth-related.
- `docs/data-mutations.md` — Data mutation standards: all writes via Drizzle helpers in `src/data`, triggered only by server actions in collocated `actions.ts` files, with typed params (no `FormData`) validated by zod. Read this before writing any data mutation code.

When you add a new file to `/docs`, list it here.

## Commands

- `npm run dev` — dev server at http://localhost:3000
- `npm run build` / `npm run start` — production build / serve
- `npm run lint` — ESLint (flat config, runs plain `eslint`)
- `npx tsc --noEmit` — type-check (no script defined for it)

No test framework is configured, so there is no test command.

## Architecture

Next.js 16 App Router project (React 19, TypeScript strict, Tailwind CSS 4), still close to the `create-next-app` scaffold. All source is in `src/app/`:

- `layout.tsx` — root layout. Loads Geist / Geist Mono via `next/font/google` and exposes them as CSS variables `--font-geist-sans` / `--font-geist-mono`. It types its props with the global `LayoutProps<"/">` helper (Next 16 typed routes) instead of a hand-written props type.
- `page.tsx` — home page.
- `globals.css` — Tailwind 4 is configured entirely in CSS (`@import "tailwindcss"` and `@theme inline`). There is no `tailwind.config` file. The `--background` / `--foreground` tokens switch on `prefers-color-scheme` and are mapped to the `bg-background` / `text-foreground` utilities.

Other config:
- Path alias `@/*` → `./src/*` (tsconfig).
- ESLint extends `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript` (`eslint.config.mjs`).

## Notes

- Next 16 and React 19 differ from older versions, so check the current Next.js docs before using an API from memory.
- The README is the unmodified create-next-app boilerplate.
