# Jomi Global

Jomi Global is a full-stack commerce application for fragrances and luxury accessories. It combines a Next.js storefront and administration interface with a Django REST Framework API.

**Demo:** https://jomi-global.vercel.app

> **Project status:** Freelance client project (Aug 2026 to Nov 2026). The demo deployment uses placeholder product data and images. Production launch is pending.

## Screenshots

| Storefront | Product page | Admin dashboard |
| --- | --- | --- |
| <img src="<img width="1920" height="1080" alt="image" src="<img width="1871" height="895" alt="Screenshot (3795)" src="https://github.com/user-attachments/assets/b61b2d1d-cd3b-48c6-a8c6-7f53f02c5542" />" />
" width="300" /> | <img src="<img width="1920" height="1080" alt="image" src="<img width="1837" height="857" alt="Screenshot (3796)" src="https://github.com/user-attachments/assets/2f03b278-9dbd-42cd-ba72-211126f0b985" />" />
" width="300" /> 

## Technology stack

| Area | Technology |
| --- | --- |
| Frontend | Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, Zustand |
| Backend | Django 5.2, Django REST Framework, django-cors-headers |
| Database | PostgreSQL through `DATABASE_URL` (SQLite can be used locally) |
| Payments | Paystack |
| Static hosting support | WhiteNoise |
| Frontend hosting | Vercel |
| Backend serving | ASGI/WSGI plus Gunicorn |

## Features

- Product catalog with category, type, brand, gender, material, price, featured, and pagination filters
- Product detail pages, cart, wishlist, checkout, tracking, and customer account views
- Session-based registration and login with email as the unique login identifier
- CSRF-protected authentication and state-changing API operations
- Paystack initialization and server-side payment verification
- Guest WhatsApp checkout and order tracking
- Staff-only dashboard for products, categories, orders, stock, and overview statistics
- Django admin for backend data management

## Architecture

The frontend communicates with the backend through same-origin paths such as `/api/catalog/products/`. Next.js rewrites these paths to `DJANGO_API_URL`, which keeps CSRF and session-cookie handling on the same browser origin.

```text
Browser
  -> Next.js route /api/*
  -> Next.js rewrite
  -> Django REST API
  -> PostgreSQL or SQLite
```

Authentication uses Django sessions rather than bearer tokens. The backend exposes a CSRF token endpoint, and the frontend obtains this token before POST, PATCH, and DELETE requests.

## Repository layout

```text
jomiglobal/
├── jomiglobal-frontend/       # Customer storefront and admin UI
│   ├── app/                   # Next.js App Router routes
│   ├── contexts/              # Authentication state
│   ├── lib/                   # API clients and shared types
│   ├── src/components/        # Reusable UI components
│   └── store/                 # Persisted cart and wishlist state
└── jomiglobal-backend/        # Django API and administration
    ├── accounts/              # Email/password authentication
    ├── catalog/               # Categories and products
    ├── orders/                # Checkout, Paystack, and tracking
    ├── dashboard/             # Staff-only management API
    ├── core/                  # Application health endpoint
    └── config/                # Django settings and root routing
```

## Prerequisites

- Node.js 20.9 or newer and npm
- Python 3.10 or newer
- PostgreSQL for a production-like environment
- A Paystack test or live secret key for payment flows

## Local setup

### 1. Backend

From the repository root:

```powershell
cd jomiglobal-backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Set the values in `jomiglobal-backend/.env`:

```dotenv
DATABASE_URL=sqlite:///db.sqlite3
DJANGO_SECRET_KEY=replace-with-a-long-random-value
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=127.0.0.1,localhost
DJANGO_CSRF_TRUSTED_ORIGINS=http://127.0.0.1:3000,http://localhost:3000
DJANGO_CORS_ALLOWED_ORIGINS=http://127.0.0.1:3000,http://localhost:3000
PAYSTACK_SECRET_KEY=
PAYSTACK_CALLBACK_URL=http://127.0.0.1:3000/payment/verify
```

Generate the Django secret independently, for example:

```powershell
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Initialize the database and create an administrator:

```powershell
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver 127.0.0.1:8000
```

The API health endpoint is `http://127.0.0.1:8000/health/`.

### 2. Frontend

Open a second terminal:

```powershell
cd jomiglobal-frontend
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Set `jomiglobal-frontend/.env.local`:

```dotenv
DJANGO_API_URL=http://127.0.0.1:8000
NEXT_PUBLIC_WHATSAPP_NUMBER=+2340000000000
```

Open `http://localhost:3000`.

## Environment variables

### Backend

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Django database URL |
| `DJANGO_SECRET_KEY` | Yes | Django cryptographic signing key |
| `DJANGO_DEBUG` | No; default `False` | Enables Django debug behavior |
| `DJANGO_ALLOWED_HOSTS` | Production: yes | Comma-separated allowed hosts |
| `DJANGO_CSRF_TRUSTED_ORIGINS` | Production: yes | Comma-separated browser origins for CSRF |
| `DJANGO_CORS_ALLOWED_ORIGINS` | Production: yes | Comma-separated allowed frontend origins |
| `PAYSTACK_SECRET_KEY` | For payments | Paystack API secret |
| `PAYSTACK_CALLBACK_URL` | For payments | Browser callback after Paystack checkout |

### Frontend

| Variable | Required | Purpose |
| --- | --- | --- |
| `DJANGO_API_URL` | Yes | Django origin used by Next.js rewrites |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | For WhatsApp checkout | WhatsApp recipient number |

Never commit `.env`, `.env.local`, database credentials, Paystack keys, or Django secret keys.

## API overview

All JSON API endpoints are rooted below `/api/`.

| Method/path | Access | Purpose |
| --- | --- | --- |
| `GET /api/catalog/categories/` | Public | Active categories |
| `GET /api/catalog/products/` | Public | Filterable, paginated product list |
| `GET /api/catalog/products/<slug>/` | Public | Product detail |
| `GET /api/auth/csrf/` | Public | Create/read CSRF token |
| `POST /api/auth/register/` | Public | Register and start a session |
| `POST /api/auth/login/` | Public | Start a session |
| `POST /api/auth/logout/` | Public | End the session |
| `GET /api/auth/me/` | Authenticated | Current user |
| `POST /api/orders/` | Public | Create an order and optional Paystack transaction |
| `GET /api/orders/mine/` | Authenticated | Orders associated with the user's email |
| `GET /api/orders/track/` | Public | Track an order with public ID and phone/email |
| `GET /api/orders/paystack/verify/?reference=` | Public | Verify and update Paystack payment |
| `/api/dashboard/*` | Staff (`is_staff`) | Overview, catalog, and order management |

The Django admin is available at `/admin/`.

## Quality checks

Backend:

```powershell
cd jomiglobal-backend
python manage.py check
python manage.py makemigrations --check --dry-run
python manage.py test
```

Frontend:

```powershell
cd jomiglobal-frontend
npm run lint
npm run build
```

## Production deployment

### Backend

Use PostgreSQL and set production environment variables:

```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE?sslmode=require
DJANGO_SECRET_KEY=<generated-secret>
DJANGO_DEBUG=False
DJANGO_ALLOWED_HOSTS=api.example.com
DJANGO_CSRF_TRUSTED_ORIGINS=https://example.com
DJANGO_CORS_ALLOWED_ORIGINS=https://example.com
PAYSTACK_SECRET_KEY=<paystack-live-or-test-key>
PAYSTACK_CALLBACK_URL=https://example.com/payment/verify
```

Run migrations and collect static assets:

```powershell
python manage.py migrate
python manage.py collectstatic --no-input
gunicorn config.wsgi:application
```

Deploy the ASGI entry point with `config.asgi:application` if the platform uses an ASGI server.

Cross-domain production deployments require the frontend and backend domains to use matching cookie, CORS, and CSRF settings. The backend enables `Secure`, `SameSite=None` session and CSRF cookies when `DJANGO_DEBUG=False`.

### Frontend

Set `DJANGO_API_URL` to the public backend origin and set `NEXT_PUBLIC_WHATSAPP_NUMBER` to the production WhatsApp number. Deploy to Vercel or another Node-compatible Next.js host. Next.js rewrites server-side `/api/*` requests to Django, so the frontend does not expose Django credentials.

## Roadmap

- Paystack webhook verification in addition to browser verification
- Rate limiting and monitoring for public order creation and order tracking
- Automated backend and frontend tests, plus CI
- Image upload and validation for product and category images
- Server-side cart and inventory reservation
