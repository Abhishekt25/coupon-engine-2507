# CouponEngine — Coupon Management & Validation System

A production-grade, extensible coupon engine built with Node.js + Express + TypeScript + PostgreSQL + Prisma on the backend, and React + Vite + TypeScript + Tailwind CSS on the frontend.



### Prerequisites
- Node.js 18+
- PostgreSQL 14+ running locally 

---

### 1. Backend Setup

```bash
cd backend
npm install

# Copy and configure environment
cp .env.example .env
# Edit .env with your PostgreSQL connection string:
# DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/coupon_system?schema=public"

# Run DB migrations
npx prisma migrate dev --name init

# Generate Prisma client
npx prisma generate

# (Optional) Seed sample data
npx ts-node src/prisma/seed.ts

# Start dev server
npm run dev
# → API running at http://localhost:4000
```

---

### 2. Frontend Setup

```bash
cd frontend
npm install

# Start dev server (proxies /api → http://localhost:4000)
npm run dev
# → UI running at http://localhost:5173
```

---

## API Reference

### Base URL: `http://localhost:4000`

---

### `POST /coupons` — Create Coupon

```json
{
  "code": "WELCOME10",
  "discountType": "percentage",
  "discountValue": 10,
  "maxDiscount": 500,
  "minCartValue": 1000,
  "expiryDate": "2026-12-31T23:59:59Z",
  "totalUsageLimit": 100,
  "perUserUsageLimit": 1,
  "allowedCategories": ["electronics", "books"]
}
```

**Response 201:**
```json
{
  "success": true,
  "data": { "id": "clxxx", "code": "WELCOME10", ... }
}
```

---

### `GET /coupons` — List Coupons

Query params: `?page=1&limit=10`

---

### `GET /coupons/:id` — Get Coupon

---

### `PATCH /coupons/:id/toggle` — Toggle Active Status

---

### `DELETE /coupons/:id` — Delete Coupon

---

### `POST /coupons/validate` — Validate (no usage recorded)

```json
{
  "code": "WELCOME10",
  "userId": "u_123",
  "items": [
    { "productId": "p_1", "category": "electronics", "price": 1200, "qty": 2 },
    { "productId": "p_2", "category": "books", "price": 400, "qty": 1 }
  ]
}
```






Built-in rules:

 Rule -  Description 
 ActiveStatusRule - Coupon must be active 
 ExpiryRule       - Coupon must not be past expiry date 
 MinCartValueRule - Cart total must meet minimum 
 TotalUsageLimitRule   - Global usage count check 
 PerUserUsageLimitRule - Per-user usage count check 
 AllowedCategoriesRule - At least one cart item must be in allowed categories 



##  Tech Stack


Runtime    - Node.js 18+ 
Framework  - Express.js 
Language   - TypeScript 
ORM        - Prisma 
Database   - PostgreSQL 
Validation - Zod 
Frontend  - React + Vite 
Styling   - Tailwind CSS 
Forms     - React Hook Form + Zod 
HTTP      - Axios 
