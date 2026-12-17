# Cosmetic Shop Frontend

Storefront, customer account, POS và admin UI. Repository này deploy độc lập
với Commerce Backend và AI Shopping Assistant.

## Chạy local

```bash
npm ci
copy .env.example .env
npm run dev
```

Mặc định Vite proxy `/api` tới `http://localhost:3001` và `/api/ai` tới
`http://localhost:8001`. Có thể đổi bằng `VITE_DEV_API_TARGET` và
`VITE_DEV_AI_TARGET`.

## Build độc lập

`VITE_API_URL` là cấu hình build-time, được bundle vào browser và không được
chứa secret.

```bash
npm run typecheck
npm run build
npm run start
```

Docker:

```bash
docker build \
  --build-arg VITE_API_URL=https://api.example.com/api \
  -t cosmetic-shop-frontend .
docker run -p 3000:3000 cosmetic-shop-frontend
```

Frontend chỉ biết HTTP contract của Backend:

```text
VITE_API_URL=https://api.example.com/api
AI requests    -> ${VITE_API_URL}/ai/* (hoặc gateway route tương ứng)
Commerce calls -> ${VITE_API_URL}/*
```

Nếu AI được deploy dưới domain riêng, cấu hình gateway/CORS tương ứng; không
đưa `BACKEND_URL`, database URL hay provider secret vào Frontend.
