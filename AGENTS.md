# Switchy Design Studio — Agent Instructions

> **Repository Role:** Design-studio Next.js workspace dedicated to converting the `mosaic-prompt-template` React template to a 1:1 Next.js App Router baseline first, then migrating the **Switchyy** SaaS application into this design system in a later phase.

---

## Non-Negotiable Rules

1. **`source-read-only/` IS STRICTLY READ-ONLY**
   - Never edit, delete, format, move, or install packages inside `source-read-only/` (or `source-read-only/switchy/`).
   - It is gitignored and kept solely as reference source for the future Switchy migration.
   - Wait for explicit user instruction before starting any Switchy migration work.

2. **Phase 1 — 1:1 Template Parity First**
   - Keep `src/components/ui/mosaic-prompt-template.tsx` visually and behaviorally 1:1 with the reference live demo:
     `https://kedhar-components.pages.dev/#mosaic-prompt-template`
   - Original template source remains archived in `templates/mosaic-prompt-template/`.
   - Current baseline uses the default `Frameloom` brand and `ice` accent.

3. **Stack & Pattern Alignment (Matches `C:\GITHUB\xurl` Production Pattern)**
   - Next.js App Router (`next@16.x`, Turbopack), React `19.x`, TypeScript `6.x`
   - Tailwind CSS `v4` (`@tailwindcss/postcss`), `clsx`, `tailwind-merge` (`@/lib/utils`)
   - Motion: `gsap` (for the mosaic pixel/scroll shader template) + `framer-motion` (ready for Aceternity / Switchy migration)
   - Icons: `lucide-react` (ready for Switchy migration)
   - Vercel Hobby zero-burn defaults: static rendering by default, zero crons, zero background polling.

4. **Application Versioning Progression Rule**
   - Single-digit decimal progression: `0.0.1` -> `0.0.2` ... -> `0.0.9` -> `0.1.0` (never `0.0.10`), `0.9.9` -> `1.0.0`.
   - Base release starts at `0.0.1`.

5. **Repo Brain**
   - Persistent context, architecture notes, and migration plan live in [`docs/REPO_BRAIN.md`](./docs/REPO_BRAIN.md).
   - Update `docs/REPO_BRAIN.md` whenever phase milestones or architectural decisions change.

6. **Anchor Links Open in a New Tab (Strict Rule)**
   - Every anchor / `<Link>` / `<a>` link (especially docs, legal, external, marketing, footer, quick links, and cross-section references) MUST open in a new tab using `target="_blank" rel="noopener noreferrer"`.
   - Only omit `target="_blank"` when an explicit in-app route transition (e.g., login redirect or dashboard tab switch) is strictly required for single-tab workflow continuity.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
