# Amanah Care Connect — Frontend Architecture

Production-ready React + TypeScript frontend designed to plug into a
**Spring Boot** REST API (and reused by the **Flutter** mobile app via the
same endpoints).

## Folder layout

```
src/
  routes/          # TanStack Router file-based pages
  components/
    ui/            # shadcn/ui primitives
    site/          # Public site sections (hero, footer, ...)
    dashboard/     # Authenticated layouts
  services/        # API integration layer
    api/
      client.ts        # fetch wrapper, JWT injection, error normalisation
      token-storage.ts # JWT persistence
    auth.service.ts
    bookings.service.ts
    aidants.service.ts
    mock/             # In-memory adapter used when VITE_USE_MOCK_API=true
  hooks/           # React data hooks (useBookings, useAidants, useAuth)
  types/
    models.ts      # Domain models shared with the backend (User, Booking, ...)
  lib/             # Cross-cutting helpers + legacy facades
```

## Environment

```
# .env
VITE_API_URL=http://localhost:8080/api
VITE_USE_MOCK_API=true   # flip to "false" once the backend is reachable
```

## Backend contract (Spring Boot)

| Method | Path                  | Body / Response                       |
| ------ | --------------------- | ------------------------------------- |
| POST   | `/auth/login`         | `LoginRequest` → `AuthSession`        |
| POST   | `/auth/signup`        | `SignupRequest` → `AuthSession`       |
| POST   | `/auth/logout`        | 204                                   |
| GET    | `/auth/me`            | `User`                                |
| PATCH  | `/users/me`           | `Partial<User>` → `User`              |
| GET    | `/aidants`            | `Aidant[]`                            |
| GET    | `/aidants/{id}`       | `Aidant`                              |
| POST   | `/aidants`            | `{id,name,city}` → `Aidant`           |
| GET    | `/bookings`           | `Booking[]` (filtered by role/JWT)    |
| POST   | `/bookings`           | `CreateBookingPayload` → `Booking`    |
| PATCH  | `/bookings/{id}`      | `Partial<Booking>` → `Booking`        |
| DELETE | `/bookings/{id}`      | 204                                   |

Auth uses **JWT Bearer tokens**. The frontend stores the access token via
`tokenStorage` and the API client (`src/services/api/client.ts`) injects the
`Authorization: Bearer <token>` header on every request. On `401` the token is
cleared automatically.

All DTO field names live in `src/types/models.ts` — keep them in sync with
the Spring Boot DTOs.

## Going to production

1. Implement the endpoints above in Spring Boot.
2. Set `VITE_API_URL` to your backend URL.
3. Set `VITE_USE_MOCK_API=false`.
4. The mock adapter under `src/services/mock/` can then be deleted.
