# Task Hub — Task Management System

A full-stack Task Management application built for the **Track A: Full-Stack Engineer** assessment. Built with Node.js + TypeScript on the backend and Next.js + TypeScript on the frontend.

---

## Stack

**Backend**
- Node.js + Express + TypeScript
- Prisma ORM with SQLite (easily swappable to PostgreSQL)
- JWT Authentication (Access Token + Refresh Token rotation)
- bcryptjs for password hashing
- Zod for request validation

**Frontend**
- Next.js 14 (App Router) + TypeScript
- Tailwind CSS with a custom design system
- Axios with automatic token refresh interceptor
- react-hot-toast for notifications
- date-fns for date formatting
- lucide-react for icons

---

## Project Structure

```
task-manager/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # DB schema (User, Task, RefreshToken)
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts  # register, login, refresh, logout
│   │   │   └── tasks.controller.ts # CRUD + toggle + pagination/filter/search
│   │   ├── middleware/
│   │   │   └── auth.ts             # JWT Bearer token middleware
│   │   ├── routes/
│   │   │   ├── auth.routes.ts
│   │   │   └── tasks.routes.ts
│   │   ├── utils/
│   │   │   └── jwt.ts              # sign/verify helpers
│   │   └── index.ts                # Express app entry point
│   ├── .env
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── auth/
    │   │   │   ├── login/page.tsx
    │   │   │   └── register/page.tsx
    │   │   ├── dashboard/page.tsx  # Main task dashboard
    │   │   ├── layout.tsx
    │   │   └── globals.css
    │   ├── components/tasks/
    │   │   ├── TaskModal.tsx       # Create / Edit modal
    │   │   └── DeleteModal.tsx     # Delete confirmation modal
    │   ├── hooks/
    │   │   ├── useAuth.tsx         # Global auth context
    │   │   └── useTasks.ts         # Task fetching + state
    │   ├── lib/
    │   │   ├── api.ts              # Axios instance + refresh interceptor
    │   │   ├── auth.ts             # Auth API functions
    │   │   └── tasks.ts            # Task API functions
    │   └── types/index.ts
    ├── .env.local
    ├── package.json
    └── tsconfig.json
```

---

## Getting Started

### 1. Backend Setup

```bash
cd backend
npm install

# Configure environment
cp .env .env          # Already configured for local SQLite

# Generate Prisma client and run migration
npx prisma generate
npx prisma migrate dev --name init

# Start development server (runs on http://localhost:4000)
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
npm install

# Start development server (runs on http://localhost:3000)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## API Reference

### Authentication — `/auth`

| Method | Endpoint          | Body                              | Auth | Description                   |
|--------|-------------------|-----------------------------------|------|-------------------------------|
| POST   | `/auth/register`  | `name`, `email`, `password`       | —    | Register and receive tokens   |
| POST   | `/auth/login`     | `email`, `password`               | —    | Login and receive tokens      |
| POST   | `/auth/refresh`   | `refreshToken`                    | —    | Rotate refresh token          |
| POST   | `/auth/logout`    | `refreshToken`                    | —    | Invalidate refresh token      |

### Tasks — `/tasks` (all require `Authorization: Bearer <token>`)

| Method | Endpoint              | Description                                     |
|--------|-----------------------|-------------------------------------------------|
| GET    | `/tasks`              | List tasks (pagination + filter + search)       |
| POST   | `/tasks`              | Create a task                                   |
| GET    | `/tasks/:id`          | Get single task                                 |
| PATCH  | `/tasks/:id`          | Update task                                     |
| DELETE | `/tasks/:id`          | Delete task                                     |
| POST   | `/tasks/:id/toggle`   | Cycle status: PENDING → IN_PROGRESS → COMPLETED |

#### GET `/tasks` query parameters

| Param     | Type                              | Description                   |
|-----------|-----------------------------------|-------------------------------|
| `page`    | number (default: 1)               | Page number                   |
| `limit`   | number (default: 10, max: 50)     | Items per page                |
| `status`  | `PENDING` / `IN_PROGRESS` / `COMPLETED` | Filter by status        |
| `priority`| `LOW` / `MEDIUM` / `HIGH`         | Filter by priority            |
| `search`  | string                            | Search by title (contains)    |

---

## Feature Checklist

### Backend (Part 1 — Mandatory)
- [x] User registration with bcrypt password hashing
- [x] User login returning Access + Refresh tokens
- [x] JWT Access Token (short-lived, 15 minutes)
- [x] JWT Refresh Token (long-lived, 7 days) with rotation on refresh
- [x] Secure logout (invalidates stored refresh token)
- [x] All four `/auth` endpoints
- [x] Task CRUD: `GET /tasks`, `POST /tasks`, `GET /tasks/:id`, `PATCH /tasks/:id`, `DELETE /tasks/:id`
- [x] Task status toggle: `POST /tasks/:id/toggle`
- [x] Pagination on `GET /tasks`
- [x] Filtering by status and priority
- [x] Search by title
- [x] Full TypeScript throughout
- [x] Prisma ORM
- [x] Zod validation with proper HTTP status codes (400, 401, 404)
- [x] Tasks scoped to logged-in user only

### Frontend (Track A — Part 2)
- [x] Login page connected to backend
- [x] Registration page connected to backend
- [x] Access token stored in localStorage, auto-attached to all requests
- [x] Refresh token used automatically to renew access (via Axios interceptor)
- [x] Task dashboard displaying all tasks from backend
- [x] Search tasks by title (debounced)
- [x] Filter by status and priority
- [x] Responsive design (mobile + desktop)
- [x] Create task (modal with title, description, priority, due date)
- [x] Edit task (modal pre-filled, includes status change)
- [x] Delete task (confirmation modal)
- [x] Toggle task status through cycle
- [x] Toast notifications for all operations
- [x] Grid and list view modes
- [x] Pagination controls
- [x] Loading skeletons
- [x] Empty states

---

## Design Notes

The UI follows a warm, editorial aesthetic using DM Serif Display for headings and DM Sans for body text. The colour palette is built around natural tones (sand, warm off-white, dark ink) rather than the typical blue-heavy SaaS palette, creating a calm and focused workspace feel. All interactions include micro-animations, staggered entrance animations, and hover states to create a polished, handcrafted feel.
