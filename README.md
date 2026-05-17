# AnotherBox 🟢
> 10-minute grocery delivery platform for Udhampur, J&K

## Live

| | Link |
|--|--|
| 🌐 Website | https://anotherbox.in |
| 🔧 Admin dashboard | https://admin.anotherbox.in |
| 🏭 Supplier portal | https://supplier.anotherbox.in |
| ⚡ API | https://api.anotherbox.in/v1/health |
| 📊 Status | https://status.anotherbox.in |
| 🎬 Demo video | [Loom link] |

## Demo credentials

| Portal | Email / Phone | Password / OTP |
|--|--|--|
| Admin | demo@anotherbox.in | demo1234 |
| Supplier | supplier@anotherbox.in | supplier1234 |
| Customer app | Phone: 9999000000 | OTP: 123456 |
| Rider app | Phone: 9999000002 | PIN: 1234 |

## What's inside

```
anotherbox/
├── apps/web          → Next.js 14 marketing site (anotherbox.in)
├── apps/customer     → React Native customer app (Expo SDK 54)
├── apps/rider        → React Native rider app (Expo SDK 54)
├── apps/admin        → Next.js 14 operations dashboard
├── apps/supplier     → Next.js 14 supplier portal
├── packages/api      → Node.js + Express + Socket.io backend
└── packages/db       → Prisma + PostgreSQL schema
```

## Tech Stack

React Native · Expo · Next.js 14 · Node.js · Express · Socket.io ·
PostgreSQL · Prisma · Redis · AWS S3 · Firebase Auth · FCM ·
Razorpay · Google Maps · Vercel · Railway · Supabase

## Architecture

```
[Customer App] ──┐
[Rider App]    ──┤
[Web]          ──┼──→ [Node.js API + Socket.io] ──→ [PostgreSQL (Supabase)]
[Admin]        ──┤         ↑↓                         [Redis (Railway)]
[Supplier]     ──┘      [Firebase]  [Razorpay]  [AWS S3]
```

## Deployment

| App | Platform | URL |
|-----|----------|-----|
| apps/web | Vercel | anotherbox.in |
| apps/admin | Vercel | admin.anotherbox.in |
| apps/supplier | Vercel | supplier.anotherbox.in |
| packages/api | Railway (Docker) | api.anotherbox.in |
| PostgreSQL | Supabase | (internal) |
| Redis | Railway | (internal) |
| Product images | AWS S3 | assets.anotherbox.in |
| apps/customer | Expo EAS | APK + QR code |
| apps/rider | Expo EAS | APK + QR code |

## Local development

```bash
# Prerequisites: Node 20+, pnpm 9+, PostgreSQL

# 1. Install deps
pnpm install

# 2. Set up environment
cp .env.example .env
# Fill in DATABASE_URL and other required vars

# 3. Set up database
pnpm db:migrate
pnpm db:seed

# 4. Start all services
pnpm dev
# web   → http://localhost:3000
# admin → http://localhost:3001
# api   → http://localhost:4000

# 5. Mobile apps
cd apps/customer && expo start
cd apps/rider    && expo start
```

## Environment variables

Copy `.env.example` to `.env` and fill in:

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `JWT_SECRET` | ✅ | Min 32 chars, used for all JWTs |
| `REDIS_URL` | ❌ | Defaults to `redis://localhost:6379` |
| `TWILIO_SID` | ❌ | OTP SMS (logs to console if absent) |
| `TWILIO_AUTH_TOKEN` | ❌ | |
| `TWILIO_PHONE` | ❌ | Sender number e.g. `+12015551234` |
| `RAZORPAY_KEY_ID` | ❌ | Payments (skipped if absent) |
| `RAZORPAY_KEY_SECRET` | ❌ | |
| `FIREBASE_PROJECT_ID` | ❌ | Push notifications |
| `DEMO_MODE` | ❌ | Set `true` to enable OTP 123456 bypass |
