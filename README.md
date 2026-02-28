# Calendly Lite

Production-ready lightweight scheduling app (simplified Calendly clone).

## Stack

- Frontend: React + Vite + TypeScript + Tailwind + React Router + Axios + React Hook Form + Zod + Context API + react-hot-toast
- Backend: Node.js + Express + TypeScript + MySQL + Prisma + JWT (httpOnly cookie) + bcrypt + Zod

## Project Structure

```text
backend/
  prisma/
    schema.prisma
    seed.ts
  src/
    controllers/
    middlewares/
    routes/
    services/
    utils/
    validators/
    app.ts
    server.ts

frontend/
  src/
    api/
    components/
    context/
    hooks/
    pages/
    routes/
    utils/
    App.tsx
    main.tsx
```

## Features

- Authentication
  - Register, login, logout, current-user endpoint
  - JWT in secure httpOnly cookie
  - Password hashing with bcrypt
  - Protected dashboard route
- Dashboard
  - Create availability with date/start/end
  - Rules enforced client + server:
    - no past date
    - end > start
    - no overlap per user/date
  - Generate public booking link (`/book/:slug`)
  - Availability list uses local state only
- Public booking page
  - 404 for missing slug
  - Shows future available dates
  - Generates 30-minute slots from availability
  - Hides already booked slots
  - Prevents double-booking with DB unique constraint + Prisma transaction

## Environment Variables

### Backend (`backend/.env`)

Copy from [`backend/.env.example`](/C:/Users/Admin/Desktop/Calendly/backend/.env.example).

```env
DATABASE_URL="mysql://user:password@localhost:3306/calendly"
JWT_SECRET="replace_with_strong_secret"
PORT=4000
NODE_ENV="development"
FRONTEND_ORIGIN="http://localhost:5173"
```

### Frontend (`frontend/.env`)

Optional, copy from [`frontend/.env.example`](/C:/Users/Admin/Desktop/Calendly/frontend/.env.example).

## Setup

### 1. Backend

```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run prisma:seed
npm run dev
```

Backend runs on `http://localhost:4000`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

## Database Schema (MySQL via Prisma)

- `User`
- `Availability`
- `BookingLink`
- `Booking`

Includes:
- unique email
- unique slug
- composite unique/index on `(bookingLinkId, date, startTime)`
- FK relations with cascade delete

## API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

### Availability

- `POST /api/availability` (protected)

### Booking Links

- `POST /api/booking-links` (protected)
- `GET /api/booking-links/:slug`
- `GET /api/booking-links/:slug/slots?date=YYYY-MM-DD`

### Bookings

- `POST /api/bookings/:slug`

## Build

```bash
# backend
cd backend && npm run build

# frontend
cd frontend && npm run build
```

