# GlowUp Cosmetics — Frontend

Web client for **GlowUp Cosmetics** (Storefront and Admin).

**Live:** https://glowup.chqv.tech

---

## Scope

### Storefront
- **Catalog:** Product listing, categories, brands, and product details.
- **Promotions:** Flash sales and voucher wallet.
- **Checkout:** Cart, checkout, payment, and order confirmation.
- **Customer Account:** Profile, addresses, orders, and favorites.

### Admin
- **Inventory and Catalog:** Products, categories, brands, suppliers, and batch inventory.
- **Sales:** Online orders, returns, and in-store POS.
- **Promotions:** Flash sales, vouchers, and reviews.
- **Operations:** Customers, staff, audit logs, reports, and store settings.

---

## Architecture

```mermaid
flowchart LR
  C["Client"] --> NG["Nginx"]
  NG --> API["Backend"]
  API --> PG["PostgreSQL"]
  API --> RD["Redis"]
```

---

## Local Setup

```bash
npm ci
cp .env.example .env
npm run dev
```

| Variable | Purpose |
| :--- | :--- |
| `VITE_API_URL` | Backend API URL injected at build time |
| `VITE_DEV_API_TARGET` | Dev proxy target for `/api` (default `http://localhost:3001`) |

---

## Verification

```bash
npm run typecheck         # Route typegen and TypeScript check
npm run verify:quick      # Oxlint and typecheck
npm run test:unit         # Unit tests (Vitest)
npm run verify:ci         # Oxlint, dependency-cruiser, jscpd, typecheck, build
```

---

## Deployment

- **Vercel:** Deploys on push to `main`.
- **Docker:**

```bash
docker build --build-arg VITE_API_URL=https://api.example.com/api -t glowup-frontend .
docker run -p 3000:3000 glowup-frontend
```

---

© 2026 Ngo Tan Thanh. All rights reserved.
