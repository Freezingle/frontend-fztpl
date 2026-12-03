# Frotnnedn

A Next.js service-booking and order-management app. Customers browse and book
services, while admins can create, edit, and delete services and manage all
bookings.

## Stack

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS v4 + custom theme in `src/app/globals.css`
- **API**: FastAPI-backed OpenAPI spec; typed client via `openapi-fetch`
- **Auth**: JWT via `AuthProvider` in `src/platform/auth/AuthContext`

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The app talks to the deployed backend at `https://backend-fztpl.onrender.com` in
production, and to `http://localhost:8000` in development. Set
`NEXT_PUBLIC_API_BASE_URL` to override this (for example in `.env.local`).

The base URL lives in `src/platform/api/config.ts`.

## Project structure

```
.
├── public/                # Static assets
├── src/
│   ├── app/               # App Router routes + page components
│   │   ├── api/           # OpenAPI-typed API client & hooks
│   │   │   ├── client.ts  # openapi-fetch client (base URL, auth middleware)
│   │   │   ├── hooks.ts   # React hooks: list/create/cancel/update services, bookings, auth
│   │   │   └── types.ts   # Auto-generated API types (openapi-typescript)
│   │   ├── services/      # Public service list + booking modal
│   │   ├── [service_id]/  # Individual service detail page
│   │   ├── bookings/new/  # Customer booking form (client)
│   │   ├── admin/         # Admin dashboard + service & booking management
│   │   ├── my-bookings/   # Customer's own bookings
│   │   ├── profile/       # Customer profile + booking stats
│   │   ├── login/         # Login form
│   │   ├── register/      # Registration form
│   │   └── page.tsx       # Home page
│   ├── components/        # Reusable UI components
│   │   └── ui/            # Buttons, inputs, modals, cards, etc.
│   └── platform/          # Shared platform logic
│       └── auth/          # JWT auth context + session restore
├── openapi.json           # OpenAPI spec (generated from the backend)
└── README.md
```

### Key directories

| Path | Purpose |
| --- | --- |
| `src/app/` | All routes, layouts, and page components |
| `src/app/api/` | API client (`client.ts`), typed hooks (`hooks.ts`), generated types (`types.ts`) |
| `src/components/ui/` | Shared UI primitives (Button, Input, Textarea, Spinner, etc.) |
| `src/platform/auth/` | `AuthProvider` & `useAuth` for login/register/logout/session restore |
| `public/` | Static assets (images, favicon, etc.) |

## Common commands

```bash
npm run dev      # Dev server at http://localhost:3000
npm run build    # Production build
npm run start    # Production server
npm run lint     # ESLint
npm run gen:api  # Regenerate API types from the backend spec
```

## Project name

The app is branded **Frotnnedn** — a portmanteau of *frontend* and
*frotnnedn* ("frontend" in a stylized form). Site name and metadata live in
`src/app/layout.tsx`, `src/components/ui/Layout.tsx`, and the homepage.
