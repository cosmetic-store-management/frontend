# GlowUp Cosmetics — Frontend

Omnichannel web client for **GlowUp Cosmetics**, unifying customer storefront, account management, in-store POS checkout, and back-office administration in a single React Router v7 application.

- **Live Demo:** https://glowup.chqv.tech
- **Backend Repository:** https://github.com/cosmetic-store-management/backend

---

## 1. Product Snapshot

> _Recommended visuals: Storefront · POS Checkout · Admin Dashboard (`public/images/`)._

---

## 2. Key Engineering Decisions

### Unified Omnichannel App vs. Separate Frontends
- **Problem:** Maintaining separate repositories for Storefront, POS, and Admin duplicates API clients, auth flows, pricing/cart types, and UI primitives.
- **Approach:** Organize domain modules under `app/public/`, `app/admin/`, and `app/auth/` sharing `app/components/` and `app/lib/`, with route-level code splitting via React Router v7.
- **Trade-off:** Slightly larger repo scope, mitigated by strict dependency boundaries enforced with `dependency-cruiser`.

### Server State vs. Client State Separation
- **Problem:** Mixing remote API cache with local UI state leads to stale inventory/order views and brittle manual cache invalidation.
- **Approach:** Use **TanStack Query** exclusively for server state (catalog, orders, reports) with targeted query invalidation, and **Zustand** strictly for ephemeral client state (cart, favorites, auth session).
- **Trade-off:** Requires discipline on query key design, but eliminates redundant state syncing.

### Build-Time Type Safety & Quality Guardrails
- **Problem:** Untyped route params, dead code, and accidental cross-module imports silently accumulate as features grow.
- **Approach:** Combine `react-router typegen`, Zod form validation (`react-hook-form`), `oxlint`, `knip`, and `dependency-cruiser` under `config/` and `npm run verify:ci`.
- **Trade-off:** Stricter local/CI checks in exchange for predictable refactors.

---

## 3. Tech Stack & Module Boundaries

- **Core:** React 19 · React Router v7 · Vite 7 · TypeScript
- **UI & State:** Tailwind CSS v4 · Radix UI (shadcn/ui) · TanStack Query · Zustand · Zod

```text
app/public/      -> Storefront & customer checkout
app/admin/       -> Catalog, inventory, orders, POS & reports
app/auth/        -> Login, registration & role guards
app/components/  -> Shared UI primitives
config/          -> Oxlint, dependency-cruiser, jscpd, knip, Playwright
```

---

## 4. Run & Verify

```bash
npm ci
cp .env.example .env
npm run dev
```

| Variable | Description |
| :--- | :--- |
| `VITE_API_URL` | Backend API base URL (build-time, e.g. `https://glowup-api.chqv.tech/api`) |
| `VITE_DEV_API_TARGET` | Local Vite proxy target for `/api` (default `http://localhost:3001`) |

```bash
npm run verify:quick   # Oxlint + route typegen + TypeScript check
npm run test:unit      # Vitest unit tests
npm run build          # Production build
```

- **Deployment:** Auto-deploys to Vercel on push to `main`; Docker build supported via `Dockerfile`.
