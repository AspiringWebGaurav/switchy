# Switchy Design Studio — Repo Brain

> Last updated: 2026-12-27  
> Current Version: `v0.0.1`  
> Phase: **Phase 2 — Switchy Migration into Mosaic Design Studio**

---

## 1. Purpose & Strategy

This repository (`switchy-design-studio`) is the staging/design-studio workspace that follows the same production structure and conventions as **`C:\GITHUB\xurl`**:

1. **Phase 1 (Current):** Convert the React/Vite `mosaic-prompt-template` into a clean, latest-version Next.js App Router project with **1:1 visual & behavioral parity** against the live template link:
   - Live reference: `https://kedhar-components.pages.dev/#mosaic-prompt-template`
   - Archived original: `templates/mosaic-prompt-template/`
   - Production component: `src/components/ui/mosaic-prompt-template.tsx`
2. **Phase 2 (Later — Do NOT Start Yet):** Migrate **Switchyy** from `source-read-only/switchy/` into this design-studio template system, adopting its WebGL mosaic sky, pixel typography, liquid-glass surfaces, and responsive architecture.

---

## 2. Read-Only Boundary

- **`source-read-only/switchy/`** is **100% READ-ONLY**.
  - Never modify, format, delete, run installs in, or commit `source-read-only/`.
  - Excluded in `.gitignore`, `eslint.config.mjs`, and `tsconfig.json`.
  - Contains Switchyy SaaS reference app (Next.js 16.2.1, React 19.2.4, Firebase Auth/Firestore, Upstash Redis, Tailwind v4, Framer Motion).

---

## 3. Production Tech Stack (Updated 2026-12-26)

| Package | Version | Role |
|---|---|---|
| `next` | `^16.5.3` | App Router + Turbopack |
| `react` / `react-dom` | `^19.3.1` | UI runtime |
| `tailwindcss` / `@tailwindcss/postcss` | `^4.3.5` | Styling foundation |
| `gsap` | `^3.15.1` | ScrollTrigger + mosaic shader choreography |
| `framer-motion` | `^15.0.3` | Motion library (Aceternity / Switchy phase) |
| `lucide-react` | `^1.96.0` | Icon library (Switchy phase) |
| `clsx` + `tailwind-merge` | `^2.1.1` / `^3.7.3` | `cn()` utility (`src/lib/utils.ts`) |
| `typescript` | `^6.0.3` | Strict type checking |
| `eslint` / `eslint-config-next` | `^10.17.0` / `^16.5.3` | Linting (with eslint plugin overrides matching `xurl`) |

---

## 4. Folder Layout (Enterprise Feature-Sliced — See `docs/ARCHITECTURE.md`)

```text
switchy-design-studio/
├── AGENTS.md                        # Agent instructions & read-only guardrails
├── docs/
│   ├── ARCHITECTURE.md              # Enterprise directory guide & feature rules
│   └── REPO_BRAIN.md                # This file — persistent project memory
├── templates/
│   └── mosaic-prompt-template/      # Original Vite/React template archive
├── source-read-only/
│   └── switchy/                     # READ-ONLY Switchyy source (do not edit)
├── public/                          # Static assets
├── src/
│   ├── app/                         # Thin Next.js App Router layer (routes/layout/meta)
│   ├── features/                    # Domain-clubbed modules (landing/ -> future Switchyy)
│   ├── components/                  # Shared UI (ui/, layout/, shared/)
│   ├── config/                      # Centralized site config (site.ts)
│   ├── hooks/                       # Shared React hooks
│   ├── lib/                         # Pure helpers (utils.ts)
│   ├── services/                    # API/external clients (future Switchyy phase)
│   ├── styles/                      # Design tokens & extra CSS layers
│   └── types/                       # Shared TypeScript types
├── eslint.config.mjs
├── next.config.ts
├── postcss.config.mjs
├── tsconfig.json
└── package.json
```

---

## 5. Conventions & Guardrails

- **Versioning:** Strict single-digit decimal roll-over (`0.0.1` .. `0.0.9` -> `0.1.0` .. `0.9.9` -> `1.0.0`).
- **Vercel Hobby Zero-Burn:** Static rendering (`force-static`), `0` crons, `0` background polling loops.
- **Git Hygiene:** Currently **local-only (do NOT push yet)** — `.git/` is linked to `https://github.com/AspiringWebGaurav/switchy.git` (`main`), with all new design-studio changes kept unstaged/local during polish. `.gitignore` excludes `node_modules/`, `.next/`, `.env*` (except `.env.example`), `.agents/`, and `source-read-only/`. Note: `.env.production` was previously tracked in the old git index and is marked deleted (`D`) in the working tree so it is dropped on the next commit.
- **Responsive Targets:** Verified at `320x700`, `390x844`, `768x1024`, `1440x900` with `scrollWidth <= innerWidth`.

---

## 6. Progress Map

| Phase | Milestone | Status | Notes |
|---|---|---|---|
| **Phase 1.1** | Audit Vite/React template & `source-read-only/switchy/` | Done | Read-only boundary locked |
| **Phase 1.2** | Convert root to Next.js `16.5.3` / React `19.3.1` / Tailwind `4.3.5` | Done | Matches `C:\GITHUB\xurl` pattern |
| **Phase 1.3** | Install `gsap`, `framer-motion`, `lucide-react`, `clsx`, `tailwind-merge` | Done | 0 vulnerabilities |
| **Phase 1.4** | Add `AGENTS.md`, `docs/REPO_BRAIN.md`, `src/app/icon.svg` | Done | Clean favicon, 0 console errors |
| **Phase 1.5** | Pass `typecheck`, `lint`, `build` & 1:1 browser comparison | Done | Exact match at `320`/`390`/`768`/`1440` |
| **Phase 1.6** | Reorganize into enterprise feature-sliced directory | Done | `templates/`, `src/features/`, `src/config/`, `docs/ARCHITECTURE.md` |
| **Phase 1.7** | Pure Tailwind v4 migration, scroll/pixel/blur fix & 1:1 authenticity audit | Done | Removed `src/styles/mosaic-prompt-template.css`; verified 1:1 DOM/computed-style/interaction parity vs. live reference |
| **Phase 1.8** | Hero-only Kinetic Grid + restored original WebGL Features/Pricing sky | Done | Kinetic Grid on Hero only; original `prism` (Features) & `waves` (Pricing) WebGL shaders restored with cell-by-cell transition & dual-theme support |
| **Phase 2** | Migrate Switchyy from `source-read-only/switchy/` | Done | Full API routes (`13` + `switchy.js`), lazy-guarded Firebase/Redis, `decision.service.ts` cache-before-auth fix, Hobby-safe opt-in SSE, `xurl`-style `/login`, dedicated `/features` + `/pricing` + `/docs` + legal pages, responsive mobile-drawer `/dashboard` (`<Suspense>`) |
| **Phase 2.1** | Stability & Resilience Hardening | Done | Added `src/lib/resilience/` (timeout, circuit breaker, failsafe, feature lifecycle registry, `resilientFetch`), hardened Redis/EventBus/rate-limit/Firebase Admin/all 7 services/API routes/`switchy.js`, added `/api/v1/health`, `<FeatureErrorBoundary>`, `error.tsx`, `global-error.tsx`, and dashboard `error.tsx` |
| **Phase 2.2** | `/prod-checklist` Hardening, Auto Backup/Restore & Responsive QA | Done | Added dual-layer AES-256-GCM + SHA-256 Firestore backup/restore (CLI `scripts/db-backup.mjs` + `scripts/db-restore.mjs`, `.github/workflows/firestore-backup.yml` zero-Vercel-burn, `/api/v1/projects/[id]/backup`, `/api/v1/projects/[id]/restore`, Dashboard `BackupRestorePanel`), `firestore.rules`, `dependabot.yml`, `switchy.js` XSS escaping, security headers, `Retry-After` rate limits, structured redacted logger, Zod validators, `ToastProvider`, custom `not-found.tsx`, `/dashboard/settings` Bjork theme + `dvh`, `/keys` endpoint bug fix, Vitest suite (7/7), and 4-viewport browser QA |
| **Phase 3** | Initialize Git & push to GitHub | Pending | Use existing `.gitignore` + `.env.example` + this progress map |
