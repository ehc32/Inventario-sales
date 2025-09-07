# Inventory & Sales Backend (Node.js + Express + TypeScript)

**Stack**: Express, TypeScript, Prisma + PostgreSQL, JWT (access+refresh), bcrypt, Swagger (OpenAPI 3.1), Pino, dotenv, Helmet, CORS, rate limit, Zod.

## Roles
- **ADMIN**: Full control (users, settings, products, sales, shifts, reports)
- **SUPERVISOR**: Manages inventory, sales, and shifts
- **VENDEDOR**: Records sales & clients and queries products

## Quick Start (Docker)
```bash
cp .env.example .env
docker compose up -d --build
# The server auto-runs migrations and seeds (admin user).
# Docs: http://localhost:3000/docs  (spec: /docs.json)
```

Default admin from `.env`:
- User: `DEFAULT_ADMIN_USERNAME`
- Email: `DEFAULT_ADMIN_EMAIL`
- Password: `DEFAULT_ADMIN_PASSWORD`

## Development (local without Docker)
```bash
cp .env.example .env
npm i
npx prisma generate
npm run dev
```

## Key Endpoints
- `POST /auth/register` `POST /auth/verify-email` `POST /auth/login` `POST /auth/refresh` `POST /auth/forgot-password` `POST /auth/reset-password` `GET /auth/me`
- Users (ADMIN): CRUD `/users`
- Settings: `GET /settings` (public), `PUT /settings` (ADMIN)
- Products: CRUD `/productos`, categories `/productos/categorias`, units `/productos/unidades`, lookup by barcode `/productos/by-barcode/:code`
- Clients: CRUD `/clientes`
- Sales: `POST /ventas` (transactional, updates stock, logs LOW_STOCK), `GET /ventas`
- Shifts: `POST /turnos/cierre`, `GET /turnos`
- Logs: `GET /logs`

RBAC set via middleware `requireRoles(...)`.

## Notes
- Email verification & password reset create tokens and return them for testing; integrate an email service in production.
- Sales support `paymentMethod` = `CASH | TRANSFER | MIXED`, with `cashAmount`, `transferAmount`, `transferRef`.
- Activity types: `LOGIN, PRODUCT_CREATE, VENTA_REGISTRADA, TURNO_CERRADO, LOW_STOCK`.
