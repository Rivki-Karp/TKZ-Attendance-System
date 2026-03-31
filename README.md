<div align="center">

# ⏱ TKZ — Time Attendance System

**A production-grade, full-stack time-attendance platform built with .NET 8 and React 19.**

Clock-in/out with tamper-proof server-side timestamps · JWT role-based access control · Admin reporting & CSV export

[![.NET](https://img.shields.io/badge/.NET-8.0-512BD4?logo=dotnet)](https://dotnet.microsoft.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2.3-764ABC?logo=redux)](https://redux-toolkit.js.org/)
[![EF Core](https://img.shields.io/badge/EF_Core-8.0-512BD4?logo=dotnet)](https://learn.microsoft.com/en-us/ef/core/)
[![SQL Server](https://img.shields.io/badge/SQL_Server-2022-CC2927?logo=microsoftsqlserver)](https://www.microsoft.com/en-us/sql-server)
[![License](https://img.shields.io/badge/License-MIT-22c55e)](LICENSE)

</div>

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Architectural Features](#key-architectural-features)
- [Project Structure](#project-structure)
- [API Reference](#api-reference)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Default Credentials](#default-credentials)
- [Technical Highlights](#technical-highlights)

---

## Project Overview

TKZ is a full-stack **Time Attendance System** that enables employees to clock in and out with server-side timestamps, while giving administrators a centralised view of all attendance records with rich filtering and one-click CSV export.

| Capability | Details |
|---|---|
| **Clock In / Out** | Single-click clock actions; open-session detection prevents double clock-in |
| **Live Zurich Clock** | Dashboard displays a live clock seeded from the server's authoritative UTC time |
| **Admin Panel** | User management, attendance filtering by user/date range, and CSV export |
| **Role-Based Access** | `Employee` and `Admin` roles enforced at both the API and UI routing levels |
| **Secure Auth** | JWT Bearer tokens · BCrypt password hashing · automatic 401-triggered session expiry |

---

## Key Architectural Features

### 🕐 Server-Side Time Synchronization

> **The client never sends a timestamp.** All clock-in/out records are exclusively timestamped on the server.

`TimeService` fetches authoritative UTC time from **[worldtimeapi.org](https://worldtimeapi.org)** (`Europe/Zurich`) on every clock action. The offset-aware datetime string returned by the API (e.g. `2026-03-31T16:30:00.000000+02:00`) is parsed as a `DateTimeOffset` and converted to UTC before being persisted — eliminating client-side clock manipulation and timezone spoofing entirely.

```
Client                     API Server                  worldtimeapi.org
  │                            │                              │
  │──── POST /clock-in ───────►│                              │
  │                            │──── GET /timezone/Europe/Zurich ──►│
  │                            │◄─── { datetime: "2026-..." } ──────│
  │                            │  parse DateTimeOffset → .UtcDateTime
  │◄─── { timestamp, ... } ───│                              │
```

---

### 🔐 Security & Authentication

- **JWT Bearer Authentication** — tokens are validated on every protected request with `ClockSkew = TimeSpan.Zero`, preventing replay attacks using nearly-expired tokens.
- **Role-Based Access Control (RBAC)** — `[Authorize(Roles = "Admin")]` guards all admin endpoints; `[Authorize]` guards employee endpoints. Roles are embedded as claims inside the JWT payload.
- **BCrypt Password Hashing** — `BCrypt.Net.BCrypt.HashPassword` with adaptive work factors; plaintext passwords are never stored or logged.
- **Axios Interceptors (Frontend)**
  - `authInterceptor` — automatically injects `Authorization: Bearer <token>` into every outgoing request from the `localStorage`-persisted token.
  - `errorInterceptor` — handles `401 Unauthorized` responses by dispatching a custom DOM event (`tkz:unauthorized`), which the app uses to clear the session and redirect to `/login` — decoupling the Axios instance from the Redux store to avoid circular imports.
- **Rate Limiting** — `POST /api/admin/users` is protected with ASP.NET Core's built-in `[EnableRateLimiting]` policy.
- **Global Exception Middleware** — `GlobalExceptionMiddleware` catches all unhandled exceptions and returns a structured `{ message }` JSON body without leaking stack traces to the client.

---

### 🗄️ State Management

The frontend uses **Redux Toolkit** with two complementary state strategies:

| Slice / API | Strategy | Persistence |
|---|---|---|
| `authSlice` | `createAsyncThunk` + `extraReducers` | `localStorage` — token and user object written on `fulfilled`, cleared on `logout` |
| `attendanceApi` | **RTK Query** (`createApi`) | In-memory cache with automatic invalidation triggered by clock mutations |

Auth state is rehydrated from `localStorage` into the Redux initial state on store initialisation, giving users a seamless post-refresh experience without a round-trip login.

---

### 🏗️ Backend Architecture — Clean Architecture

The backend is separated across four independent projects:

```
TKZ.Core      → Entities, DTOs, Interfaces            (zero outbound dependencies)
TKZ.Data      → EF Core DbContext, Repository impls   (depends on Core)
TKZ.Service   → Business logic, TimeService           (depends on Core)
TKZ.API       → Controllers, Middleware, DI root      (depends on all)
```

Key patterns applied:

- **Service-Repository Pattern** — controllers depend only on `IUserService` / `IAttendanceService`; services depend only on `IUserRepository` / `IAttendanceRepository`. Concrete implementations are composed in `ServiceCollectionExtensions.cs`.
- **DTO Projection** — entities are never exposed on API responses. Dedicated DTOs (`AttendanceRecordDto`, `AdminAttendanceRecordDto`, `ClockActionResultDto`, etc.) are mapped manually in the service layer.
- **Typed `HttpClient`** — `TimeService` is registered via `services.AddHttpClient<ITimeService, TimeService>(...)`, leveraging `IHttpClientFactory` connection pooling and preventing socket exhaustion.
- **Auto-Migration + Seeding** — on startup, `db.Database.MigrateAsync()` applies any pending migrations, then seeds a default `admin` account if the `Users` table is empty.

---

## Project Structure

```
TKZ/
├── backend/
│   ├── TKZ.sln
│   ├── TKZ.API/                         # Composition root & HTTP layer
│   │   ├── Controllers/
│   │   │   ├── AuthController.cs        # POST /api/auth/login
│   │   │   ├── AttendanceController.cs  # Clock-in/out, history, active session
│   │   │   ├── AdminController.cs       # User & attendance mgmt (Admin only)
│   │   │   └── TimeController.cs        # GET /api/time/current
│   │   ├── Extensions/
│   │   │   └── ServiceCollectionExtensions.cs  # DI, JWT, Swagger config
│   │   ├── Middleware/
│   │   │   └── GlobalExceptionMiddleware.cs
│   │   ├── appsettings.json
│   │   └── Program.cs
│   │
│   ├── TKZ.Core/                        # Domain primitives (no outbound deps)
│   │   ├── Constants/                   # AppConstants, UserRole, AttendanceStatus
│   │   ├── DTOs/
│   │   │   ├── Admin/                   # UserDto, AdminAttendanceRecordDto
│   │   │   ├── Attendance/              # AttendanceRecordDto, ClockActionResultDto
│   │   │   ├── Auth/                    # LoginRequestDto, LoginResponseDto, RegisterRequestDto
│   │   │   └── Time/
│   │   ├── Entities/
│   │   │   ├── User.cs
│   │   │   └── AttendanceRecord.cs
│   │   └── Interfaces/
│   │       ├── IUserService.cs / IUserRepository.cs
│   │       ├── IAttendanceService.cs / IAttendanceRepository.cs
│   │       └── ITimeService.cs
│   │
│   ├── TKZ.Data/                        # EF Core persistence layer
│   │   ├── Context/TkzDbContext.cs
│   │   ├── Repositories/
│   │   └── Migrations/
│   │
│   └── TKZ.Service/                     # Business logic layer
│       ├── AttendanceService.cs
│       ├── UserService.cs
│       └── TimeService.cs               # worldtimeapi.org integration
│
└── frontend/
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.js
    └── src/
        ├── components/
        │   ├── Admin/                   # AdminDashboard, AddUserDialog
        │   ├── Auth/                    # LoginForm
        │   ├── Common/                  # Shared UI primitives
        │   └── Dashboard/               # ClockToggle, AttendanceHistory,
        │                                # ZurichClock, Dashboard
        ├── interceptors/
        │   ├── authInterceptor.ts       # Injects Bearer token on every request
        │   └── errorInterceptor.ts      # 401 → custom event → session clear
        ├── models/                      # TypeScript interfaces (User, Attendance)
        ├── router/                      # React Router v7 route config
        ├── services/
        │   ├── attendanceApi.ts         # REST service functions + AbortSignal support
        │   └── axiosInstance.ts         # Configured Axios instance with interceptors
        ├── store/
        │   ├── index.ts                 # configureStore
        │   ├── api/attendanceApi.ts     # RTK Query createApi (clock, history, active)
        │   └── slices/authSlice.ts      # JWT + user state + localStorage persistence
        └── utils/
            ├── format.ts                # toZurichString, formatDuration
            └── apiWrapper.ts            # Unified GET/POST wrappers with error handling
```

---

## API Reference

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/login` | Public | Authenticate and receive a signed JWT token |

### Attendance

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/attendance/clock-in` | Bearer | Clock in — server timestamps via worldtimeapi.org |
| `POST` | `/api/attendance/clock-out` | Bearer | Clock out — server timestamps via worldtimeapi.org |
| `GET` | `/api/attendance/history` | Bearer | Paginated history (`?page=1&pageSize=10`) |
| `GET` | `/api/attendance/active` | Bearer | Returns the open session, or `null` if not clocked in |

### Time

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/time/current` | Public | Returns authoritative UTC time `{ utcDateTime: "...Z" }` |

### Admin

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/admin/users` | Admin | Register a new employee (rate-limited) |
| `GET` | `/api/admin/users` | Admin | List all registered users |
| `GET` | `/api/admin/attendance` | Admin | Filtered records (`?userId&from&to&page&pageSize`) |
| `GET` | `/api/admin/attendance/export` | Admin | Download filtered records as a `.csv` file |

---

## Getting Started

### Prerequisites

| Tool | Version |
|------|---------|
| .NET SDK | 8.x |
| SQL Server | 2019+ or LocalDB |
| Node.js | 20+ |
| npm | 10+ |

---

### Backend

```bash
# 1. Navigate to the API project
cd backend/TKZ.API

# 2. Apply database migrations — creates the DB and all tables automatically
dotnet ef database update

# 3. Start the development server
dotnet run
# API:     https://localhost:<port>
# Swagger: https://localhost:<port>/swagger
```

> The application **auto-seeds a default admin account** on first run if the Users table is empty  
> (see [Default Credentials](#default-credentials)).

**Adding a new migration:**

```bash
dotnet ef migrations add <MigrationName> \
  --project TKZ.Data \
  --startup-project TKZ.API
```

---

### Frontend

```bash
# 1. Navigate to the frontend directory
cd frontend

# 2. Install dependencies
npm install

# 3. Configure the API base URL
echo "VITE_API_URL=https://localhost:7000/api" > .env

# 4. Start the Vite dev server  →  http://localhost:5173
npm run dev
```

---

## Environment Variables

### Backend — `appsettings.json`

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=.;Database=TKZ_TimeAttendance;Trusted_Connection=True;TrustServerCertificate=True;"
  },
  "JwtSettings": {
    "SecretKey": "<min-32-character-secret-key>",
    "Issuer": "TKZ-API",
    "Audience": "TKZ-Client"
  }
}
```

> ⚠️ **Production:** Store `JwtSettings:SecretKey` in an environment variable or a secrets manager (e.g. Azure Key Vault). **Never commit secrets to source control.**

### Frontend — `.env`

```env
VITE_API_URL=https://localhost:7000/api
```

---

## Default Credentials

A default administrator is seeded on first startup when the `Users` table is empty.

| Field | Value |
|-------|-------|
| Username | `admin` |
| Password | `Admin@123` |
| Role | `Admin` |

> ⚠️ **Change this password immediately** after first login in any non-local environment.

---

## Technical Highlights

### AbortController — Race Condition Prevention

Data-fetching functions that can be triggered by rapid user interaction (e.g. pagination, date-range changes in the Admin dashboard) accept an `AbortSignal`:

```typescript
// services/attendanceApi.ts
export const getHistory = async (
  page: number,
  pageSize: number,
  signal?: AbortSignal,             // ← passed from AbortController.signal
): Promise<AttendanceRecord[]> => { ... };

// components/Admin/AdminDashboard.tsx
useEffect(() => {
  const controller = new AbortController();
  fetchRecords(controller.signal);
  return () => controller.abort();  // cancels in-flight request on cleanup
}, [filters]);
```

This guarantees that stale responses from superseded requests never overwrite data from a newer query.

---

### DST-Aware Zurich Time Formatting

All UTC timestamps are displayed in **Europe/Zurich** local time, automatically honouring Central European Summer Time (CEST, UTC+2) vs. CET (UTC+1):

```typescript
// utils/format.ts
export function toZurichString(isoUtc: string): string {
  return new Date(isoUtc).toLocaleString('en-CH', {
    timeZone: 'Europe/Zurich',
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}
```

Date range filter queries are bound end-of-day to Zurich midnight via `Intl.DateTimeFormat` offset detection — so a "filter by date" search always captures the full Zurich calendar day regardless of the UTC offset currently in effect.

---

### Live Dashboard Clock — Server-Anchored Ticking

The `ZurichClock` component fetches the server's UTC time **once** on mount, computes `offset = serverTime − Date.now()`, then applies that offset on every `setInterval` tick. The clock stays synchronised to the server's authoritative time source without polling the API every second.

---

### Structured Error Handling

`errorInterceptor` maps every HTTP error class to a distinct action:

| Status | Behaviour |
|--------|-----------|
| No response | User-facing network error message |
| `401` | Fires `tkz:unauthorized` DOM event → Redux `logout` → redirect to `/login` |
| `403` | Console warning |
| `404` | Console warning with the requested URL |
| `422` | Console warning with validation payload |
| `4xx` | Generic client-error log |
| `5xx` | Console error |

Server-side, `GlobalExceptionMiddleware` ensures every unhandled exception produces a consistent `{ message }` JSON response with an appropriate HTTP status code — stack traces are never surfaced to the client.

---

<div align="center">

Built with care · TKZ © 2026

</div>
