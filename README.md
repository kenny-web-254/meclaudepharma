# PharmaOS

PharmaOS is a premium AI-ready pharmacy management PWA built with React, Vite, TypeScript, Tailwind CSS, shadcn-style components, Express, MongoDB, JWT auth, PWA caching, OCR and barcode integration architecture.

## Features

- Installable offline-capable PWA with app-shell caching, offline banners, cached demo data, and sync queue architecture.
- JWT authentication, protected routes, role-aware navigation, secure logout, session persistence, and RBAC-ready API middleware.
- Smart dashboard with revenue, stock health, expiry risk, top medicines, recent activity, alerts, and animated charts.
- Enterprise inventory system with batch tracking, stock movement logs, barcode/OCR-ready workflows, advanced filtering, sorting, pagination, and quick-add modal.
- Modern POS with instant search, cart, barcode lookup, tax, discounts, receipt preview, printing, sales analytics, and keyboard-friendly workflow.
- Prescription, patient, supplier, purchase, reports, notifications, and settings modules.
- AI/OCR service architecture for Tesseract.js, Google Vision, OpenAI Vision, medicine label extraction, confidence scoring, and validation.
- Express/Mongo backend with MVC structure, validation, rate limiting, sanitization, error handling, logging, Cloudinary config, and seed data.
- Kenyan shilling (`KES`) locked across pricing, POS receipts, inventory valuation, exports, dashboards, and reports.

## Stack

Frontend: React, Vite, TypeScript, Tailwind CSS, Framer Motion, Zustand, TanStack Table, React Hook Form, Zod, React Router, Recharts, Axios, html5-qrcode, ZXing, Tesseract.js, Vite PWA.

Backend: Node.js, Express, MongoDB/Mongoose, JWT, bcryptjs, Cloudinary, Zod, Helmet, rate limiting, sanitization.

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
copy .env.example .env
```

3. Start the full stack:

```bash
npm run dev
```

Client: `http://localhost:5173`
API: `http://localhost:8080/api`

Demo login:

- Email: `admin@pharmaos.local`
- Password: `password123`

The client includes local demo fallbacks, so the PWA remains usable even when MongoDB is not configured.

## Production Build

```bash
npm run build
```

## Deployment

### Full-stack deployment on Vercel

- Root directory: repository root
- Build command: `npm run build`
- Output directory: `client/dist`
- API bridge: `/api/*` rewrites to the bundled Express server entry in `api/index.js`.
- Environment variables: set `MONGODB_URI`, `MONGODB_DB=pharmaos`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, and `VITE_API_URL=/api`.

### Backend on Render

- Root directory: `server`
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Environment variables: set all server keys from `.env.example`

### MongoDB Atlas

Create an Atlas cluster, database user, and IP allow list. Set `MONGODB_URI` to your Atlas connection string.
Set `MONGODB_DB=pharmaos` when your Atlas URI does not include a database path.

## API Overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `GET /api/medicines`
- `POST /api/medicines`
- `PATCH /api/medicines/:id`
- `DELETE /api/medicines/:id`
- `GET /api/sales`
- `POST /api/sales`
- `GET /api/prescriptions`
- `POST /api/prescriptions`
- `GET /api/customers`
- `GET /api/suppliers`
- `GET /api/purchases`
- `GET /api/reports/summary`
- `GET /api/notifications`

## Offline Architecture

The client uses `vite-plugin-pwa` with app-shell caching, stale-while-revalidate API caching, offline fallback state, a sync queue abstraction, and visible connectivity indicators. Background sync and push notifications are prepared through service-worker registration hooks and API-ready notification models.
