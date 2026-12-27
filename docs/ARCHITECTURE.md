# Enterprise Architecture & Directory Guide

This project uses a **feature-sliced, modular Next.js App Router** directory designed to scale cleanly from the Phase 1 template into the full **Switchyy** SaaS application.

---

## Root Layout

```text
switchy-design-studio/
├── docs/                  # Repo brain, progress map & architecture docs
│   ├── ARCHITECTURE.md    # This guide
│   └── REPO_BRAIN.md      # Persistent project memory & progress map
├── templates/             # Archived original source templates (reference only)
│   └── mosaic-prompt-template/
├── source-read-only/      # STRICTLY READ-ONLY Switchyy source (do not edit)
├── public/                # Static assets (icons, images, manifests)
├── src/                   # Application source code
├── AGENTS.md              # Agent rules & non-negotiable guardrails
├── eslint.config.mjs
├── next.config.ts
├── postcss.config.mjs
├── tsconfig.json
├── package.json
└── README.md
```

---

## `src/` Module Layout (Easy to Club, Easy to Navigate)

```text
src/
├── app/                   # THIN routing layer ONLY (layouts, pages, metadata, API routes)
│   ├── globals.css
│   ├── icon.svg
│   ├── layout.tsx
│   └── page.tsx           # Delegates straight to @/features/landing
├── features/              # Domain-clubbed feature modules (business logic + UI)
│   └── landing/           # Phase 1 landing page module
│       ├── components/
│       │   └── landing-view.tsx
│       └── index.ts       # Public barrel export
├── components/            # Shared, domain-agnostic UI library
│   ├── ui/                # Primitives & design-system components (shadcn/Aceternity ready)
│   │   └── mosaic-prompt-template.tsx
│   ├── layout/            # Shared app shells, headers, sidebars, footers
│   └── shared/            # Cross-feature reusable widgets
├── config/                # Centralized app config, metadata, version & nav definitions
│   └── site.ts
├── hooks/                 # Shared React hooks
├── lib/                   # Pure utilities, helpers, cn()
│   └── utils.ts
├── services/              # External clients & API wrappers (Firebase, Redis, fetchers)
├── styles/                # Future design tokens, CSS layers & theme sheets
└── types/                 # Shared TypeScript contracts & barrel exports
    └── index.ts
```

---

## Rules for Adding New Features (Phase 2 — Switchyy Migration)

When adding a new domain module (e.g., `auth`, `dashboard`, `modes`, `projects`, `settings`, `docs`, `legal`), create a self-contained folder under `src/features/<name>/`:

```text
src/features/<name>/
├── components/            # Feature-specific UI
├── hooks/                 # Feature-specific hooks (optional)
├── services/              # Feature-specific API/data calls (optional)
├── types.ts               # Feature-specific types (optional)
└── index.ts               # Public API imported by src/app/*
```

- **Routes stay thin:** `src/app/<route>/page.tsx` only reads route params/metadata and renders the view from `@/features/<name>`.
- **No cross-feature deep imports:** Always import from `@/features/<name>` (its `index.ts`), never from internal subfiles.
- **Shared UI stays pure:** Put generic reusable components in `src/components/ui/` (or `layout/` / `shared/`).
- **One place for config:** Store site metadata, brand strings, and version (`v0.0.1`) in `src/config/site.ts`.
