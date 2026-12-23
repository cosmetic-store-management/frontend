# GlowUp Cosmetics — Frontend

Omnichannel storefront, customer portal, POS, and admin dashboard for **GlowUp Cosmetics**.

- **Live Demo:** https://glowup.chqv.tech
- **Backend Repository:** https://github.com/cosmetic-store-management/backend

---

## 1. Preview

> _Screenshots (Storefront · POS Checkout · Admin Dashboard) — add images under `public/images/` and link here._

---

## 2. Key Highlights

- **Omnichannel Experience:** Unified React Router v7 application serving public storefront, customer account, in-store POS checkout, and back-office admin.
- **State & Data Synchronization:** Server-state caching and optimistic mutations via TanStack Query paired with lightweight Zustand stores for cart and favorites.
- **Form & Schema Safety:** End-to-end form validation with React Hook Form + Zod and strict TypeScript type generation (`react-router typegen`).
- **Code Quality Guardrails:** Automated checks for linting (`oxlint`), dependency boundaries (`dependency-cruiser`), duplication (`jscpd`), and dead code (`knip`).

---

## 3. Tech Stack & Project Structure

| Layer | Technology |
| :--- | :--- |
| Framework | React 19, React Router v7, Vite 7 |
| Styling & UI | Tailwind CSS v4, Radix UI (shadcn/ui), Framer Motion |
| State & Forms | TanStack Query, Zustand, React Hook Form, Zod |
| Testing & QA | Vitest, Playwright, Oxlint, Knip |

```text
frontend/
├── app/
│   ├── admin/              # Admin management modules (catalog, orders, inventory, POS, reports)
│   ├── auth/               # Authentication & role-based access
│   ├── components/         # Shared UI primitives
│   ├── hooks/              # Reusable hooks
│   ├── lib/                # API client, SEO & utilities
│   ├── public/             # Customer storefront & checkout
│   ├── routes/             # React Router v7 route entrypoints
│   └── store/              # Global client state (Zustand)
├── config/                 # Quality & test configs (oxlint, depcruise, jscpd, knip, playwright)
├── public/                 # Static assets
├── Dockerfile
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

---

## 4. Quick Start

```bash
npm install --legacy-peer-deps
cp .env.example .env
npm run dev
```

### Environment Variables

| Variable | Purpose |
| :--- | :--- |
| `VITE_API_URL` | Backend API base URL (build-time, e.g. `https://glowup-api.chqv.tech/api`) |
| `VITE_DEV_API_TARGET` | Local Vite dev proxy target for `/api` (default `http://localhost:3001`) |

### Common Scripts

```bash
npm run typecheck         # Route typegen + TypeScript check
npm run verify:quick      # Oxlint + typecheck
npm run test:unit         # Vitest unit tests
npm run build             # Production build
```

---

## 5. Deployment

- **Vercel:** Auto-deploys on push to `main` (Install Command: `npm install --legacy-peer-deps`).
- **Docker:**

```bash
docker build --build-arg VITE_API_URL=https://glowup-api.chqv.tech/api -t glowup-frontend .
docker run -p 3000:3000 glowup-frontend
```
