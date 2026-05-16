# AnotherBox

**Fresh groceries in 10 minutes.**

Blinkit-style hyperlocal grocery delivery platform serving Udhampur, Jammu & Kashmir, India.
Two dark stores. 70% city coverage. 500+ products.

## Stack

| Layer | Tech |
|---|---|
| Mobile apps | React Native (Expo SDK 51) |
| Web / Portals | Next.js 14 (App Router) |
| Backend API | Node.js + Express + TypeScript |
| Database | PostgreSQL + Prisma ORM |
| Cache | Redis |
| Storage | AWS S3 |
| Payments | Razorpay |
| Auth / Push | Firebase Auth + FCM |
| Maps | Google Maps SDK |
| OTP backup | Twilio |

## Monorepo structure

```
anotherbox/
├── apps/
│   ├── web/          # Marketing site — anotherbox.in
│   ├── customer/     # Customer mobile app (Expo)
│   ├── rider/        # Rider / delivery partner app (Expo)
│   ├── admin/        # Operations dashboard (Next.js)
│   └── supplier/     # Supplier procurement portal (Next.js)
├── packages/
│   ├── api/          # Shared REST API + WebSockets
│   ├── db/           # Prisma schema + migrations + seed
│   ├── ui/           # Shared web component library
│   ├── ui-native/    # Shared React Native component library
│   └── config/       # ESLint, TypeScript, Tailwind configs
```

## Getting started

```bash
# Prerequisites: Node 20+, pnpm 9+, PostgreSQL 15+, Redis 7+

cp .env.example .env
# Fill in DATABASE_URL and other required vars

pnpm install
pnpm db:generate
pnpm db:push
pnpm db:seed
pnpm dev
```

## Domain

[anotherbox.in](https://anotherbox.in) — Udhampur, J&K, India
