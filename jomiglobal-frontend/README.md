# Jomi Global Frontend

This directory contains the Next.js customer storefront and staff dashboard for Jomi Global.

## Requirements

- Node.js 20.9 or newer
- A running Jomi Global Django API

## Setup

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Configure:

```dotenv
DJANGO_API_URL=http://127.0.0.1:8000
NEXT_PUBLIC_WHATSAPP_NUMBER=+2340000000000
```

Open `http://localhost:3000`.

## Commands

```powershell
npm run dev
npm run lint
npm run build
npm run start
```

The frontend rewrites `/api/*` requests to `DJANGO_API_URL` through `next.config.ts`. See the repository [root README](../README.md) for the complete architecture, backend setup, API, deployment, and security information.
