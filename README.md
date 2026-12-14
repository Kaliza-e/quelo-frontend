# Quelo Frontend

**Connect. Access. Belong.**

The web and Progressive Web App (PWA) client for **Quelo** — a unified community services platform bringing **SmartQueue** (digital queue management), **Lost & Found** (visual item reporting and private ownership claims), **Institution Workspaces**, and **Platform Administration** into one responsive application.

- **Companion Repository**: [quelo-backend](https://github.com/Kaliza-e/quelo-backend)
- **Frontend Repository**: [quelo-frontend](https://github.com/Kaliza-e/quelo-frontend)

---

## Table of Contents

1. [Product Overview](#product-overview)
2. [Implemented Features](#implemented-features)
3. [Technology Stack](#technology-stack)
4. [Application Architecture](#application-architecture)
5. [Directory Structure](#directory-structure)
6. [Getting Started](#getting-started)
7. [Environment Variables](#environment-variables)
8. [Backend Integration](#backend-integration)
9. [Authentication & Role Routing](#authentication--role-routing)
10. [Progressive Web App (PWA)](#progressive-web-app-pwa)
11. [Build & Deployment](#build--deployment)
12. [Screenshots](#screenshots)
13. [Troubleshooting](#troubleshooting)
14. [Contributing](#contributing)

---

## Product Overview

Quelo is organized into three role-aware experiences built on a shared teal design system (`#073B36` deep teal, `#12BFAE` turquoise, `#E8F7F4` soft mint, `#F5F8F7` warm off-white, and `Plus Jakarta Sans`):

1. **Community User App (`/home`, `/queues`, `/lost-found`, `/activity`, `/profile`)**
   Designed mobile-first with a 5-tab bottom navigation bar on phones and a collapsible sidebar on desktop. Members check active queue tickets, discover participating institutions, join queues remotely or onsite, report/search Lost & Found items with photos, and submit private ownership claims.
2. **Institution Workspace (`/institution/*`)**
   Dedicated operational console for `OPERATOR` and `INSTITUTION_ADMIN` accounts featuring throughput analytics, a one-tap Queue Operator Desk (`Call Next`, `Start Serving`, `Complete`, `Skip`), branch/service configuration, private claim verification, and CSV report exports.
3. **Platform Administration (`/platform/*`)**
   Separated governance console for `PLATFORM_ADMIN` accounts to review and approve pending institution applications, manage user role assignments, configure platform policies, and inspect or export audit logs.

---

## Implemented Features

### Currently Implemented
- **Splash & Session Hydration (`/`, `/splash`)**: Restores persisted JWT sessions from `localStorage` via `AuthContext` (`initializing` state) and routes authenticated users directly to their role home (`/home`, `/institution`, or `/platform`) or unauthenticated users to `/login`.
- **Authentication (`/login`, `/register`, `/forgot-password`)**:
  - Sign in via email or username + password, with inline validation and show/hide toggle.
  - Registration with selectable account-type cards (**Community Member** and **Institution Representative**). Self-registration always assigns the `USER` role; Institution Representatives can optionally submit a `PENDING` institution application for Platform Admin approval.
  - Optional Google OAuth 2.0 Sign-In (`GoogleSignIn.jsx`), automatically enabled when `VITE_GOOGLE_CLIENT_ID` is configured.
- **Home Dashboard (`/home`)**:
  - Time-aware personalized greeting (`DashboardGreeting`), live activity metrics (`OverviewMetrics`), active ticket progress or inviting empty state (`MyQueueCard`), core quick actions (`QuickActionsGrid`), institution discovery (`InstitutionDiscoveryGrid`), and recent Lost & Found reports with photo thumbnails.
- **SmartQueue (`/queues`)**:
  - Institution and category discovery, remote vs. onsite join mode selection, digital ticket issuance (`A-001` format), 4-step progress tracker (`WAITING -> CALLED -> SERVING -> COMPLETED`), estimated wait display, and confirmation-guarded ticket cancellation (`QueloConfirmDialog`).
- **Lost & Found (`/lost-found`)**:
  - Filterable `All / Found / Lost` item grid, category filters, and search.
  - Multi-image upload (`ImageUploader`) supporting desktop drag-and-drop, device file picker, mobile camera capture (`capture="environment"`), client-side format/size validation (JPG, PNG, WebP, GIF up to 5 MB), upload progress, and replace/remove controls.
  - Interactive `16:10` `ImageGallery` with thumbnail strip and fullscreen keyboard-accessible lightbox.
  - Private ownership claim modal keeping proof details and contact information hidden from public listings.
- **Unified Global Notifications (`queloNotify.jsx`)**:
  - Branded `success`, `error`, `warning`, and `info` toasts positioned `top-right` on desktop and `top-center` on mobile, paired with an accessible topbar notification popover.
- **Activity & Profile (`/activity`, `/profile`)**:
  - Queue history, submitted claims, reported items, notification preferences, contextual browser alert permission toggle, PWA install status, and profile photograph upload/removal (`PUT /api/auth/me/avatar`).
- **Live Bus Tracking Client (`src/services/websockets.js`)**:
  - Socket.IO client service targeting `/ws/tracking` (`bus:subscribe` / `bus:location`) to pair with the backend tracking module. *(Note: No dedicated public Live Bus Map UI route is currently mounted in `src/App.jsx`.)*

### Planned / Future Enhancements
- Dedicated Live Bus Map UI view wired to `wsService` in `src/App.jsx`.
- Backend-driven password reset email token flow (currently `/forgot-password` provides guided recovery instructions).
- VAPID Web Push subscription storage for background push notifications when the app is closed.

---

## Technology Stack

| Category | Technology | Version (from `package.json`) |
| :--- | :--- | :--- |
| UI Framework | React | `^19.2.6` |
| Build Tool | Vite | `^8.0.12` |
| Routing | React Router DOM | `^7.15.1` |
| Styling | Tailwind CSS | `^3.4.19` |
| UI Primitives | Radix UI (`label`, `select`, `slot`, `tabs`) | `^2.1.8` – `^2.2.6` |
| Icons | Lucide React | `^1.17.0` |
| HTTP Client | Axios | `^1.16.1` |
| Notifications | Sonner (custom Quelo renderer) | `^2.0.7` |
| OAuth Client | `@react-oauth/google` | `^0.13.5` |
| Linting | ESLint | `^10.3.0` |

---

## Application Architecture

- **Lazy Route Code Splitting (`src/App.jsx`)**: All page modules load via `React.lazy()` wrapped in `<Suspense fallback={<QueloSplash />} />`, keeping the initial production entry chunk compact (~283 kB minified / ~90 kB gzip).
- **State & Contexts**:
  - `AuthContext` (`src/contexts/AuthContext.jsx`): Hydrates JWT + user profile, normalizes roles (`USER`, `OPERATOR`, `INSTITUTION_ADMIN`, `PLATFORM_ADMIN` + legacy aliases), and exposes `login`, `register`, `setSession`, and `logout`.
  - `PwaContext` (`src/contexts/PwaContext.jsx`): Registers `/sw.js` in production builds, tracks online/offline state, captures `beforeinstallprompt`, and handles contextual `Notification.requestPermission()`.
- **API & Resilience Layer (`src/services/api.js`, `src/services/queloApi.js`)**:
  - `api.js` injects the `Authorization: Bearer <token>` header automatically and handles `401` session expiration.
  - `queloApi.js` wraps `/api/quelo/*` and `/api/uploads/images`, with `resolveAssetUrl()` resolving relative `/uploads/...` paths against the configured backend origin.

---

## Directory Structure

```text
quelo-frontend/
├── public/
│   ├── icon-192.png                  # 192x192 PWA icon
│   ├── icon-512.png                  # 512x512 maskable PWA icon
│   ├── manifest.webmanifest          # PWA manifest (standalone, theme #073B36)
│   ├── offline.html                  # Offline navigation fallback document
│   ├── quelo-icon.svg                # Standalone geometric Q app icon
│   ├── quelo-logo.svg                # Primary Quelo SVG lockup
│   └── sw.js                         # Service worker (shell caching, bypasses /api & /ws)
├── src/
│   ├── components/
│   │   ├── brand/QueloBrand.jsx      # QueloSymbol, QueloAppIcon, QueloLogo, QueloSplash
│   │   ├── home/                     # DashboardGreeting, OverviewMetrics, MyQueueCard, QuickActionsGrid, InstitutionDiscoveryGrid
│   │   ├── layouts/                  # InstitutionLayout.jsx, PlatformLayout.jsx
│   │   ├── pwa/PwaStatusBanner.jsx   # Offline connectivity banner & non-intrusive install bar
│   │   ├── ui/                       # ImageUploader.jsx, ImageGallery.jsx, QueloConfirmDialog.jsx, Radix primitives
│   │   ├── GoogleSignIn.jsx          # Conditional Google OAuth login button
│   │   ├── ProtectedRoute.jsx        # Role-based route guard
│   │   └── QueloShell.jsx            # Collapsible desktop sidebar, mobile drawer & 5-tab bottom nav
│   ├── contexts/
│   │   ├── AuthContext.jsx
│   │   └── PwaContext.jsx
│   ├── pages/
│   │   ├── Splash.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── ForgotPassword.jsx
│   │   ├── NotFound.jsx
│   │   ├── quelo/                    # QueloHome, SmartQueue, LostAndFound, Activity, Profile
│   │   ├── institution/              # InstitutionOverview, QueueOperatorDesk, InstitutionServices, InstitutionLostFound, InstitutionStaffReports
│   │   └── platform/                 # PlatformOverview, PlatformInstitutions, PlatformUsers, PlatformAuditSettings
│   ├── services/
│   │   ├── api.js                    # Axios instance, JWT interceptor & legacy/auth helpers
│   │   ├── queloApi.js               # Quelo Institutions, Queues, Lost & Found, Platform & Uploads APIs
│   │   ├── queloNotify.jsx           # Unified Quelo toast notification API
│   │   └── websockets.js             # Socket.IO client for /ws/tracking
│   ├── styles/
│   │   ├── fonts.css                 # Plus Jakarta Sans Google Font import
│   │   └── index.css                 # Tailwind directives, Quelo tokens, safe-area & motion styles
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── index.html
├── package.json
└── tailwind.config.js
```

---

## Getting Started

### Prerequisites
- **Node.js** `20+` (tested on `v22.15.0`) and **npm** `10+`
- Running instance of **[quelo-backend](https://github.com/Kaliza-e/quelo-backend)** (default: `http://localhost:8080`)

### Installation & Local Development

1. **Clone the repository and install dependencies**
   ```bash
   git clone https://github.com/Kaliza-e/quelo-frontend.git
   cd quelo-frontend
   npm install
   ```
   `npm install` downloads all React, Vite, Tailwind, and UI dependencies declared in `package.json`.

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Update `.env` to match your backend URL (see [Environment Variables](#environment-variables)).

3. **Start the development server**
   ```bash
   npm run dev
   ```
   Runs `vite` with Hot Module Replacement at `http://localhost:5173`. (`npm start` is an alias for `vite`.)

---

## Environment Variables

Defined in `.env.example` and read via `import.meta.env`:

| Variable | Default in Code | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | `http://localhost:8080/api` | Base URL for all REST API requests in `src/services/api.js` and asset resolution in `src/services/queloApi.js`. |
| `VITE_WS_URL` | `http://localhost:8080` *(in `websockets.js`)* | Base WebSocket server URL for Socket.IO realtime connections. |
| `VITE_GOOGLE_CLIENT_ID` | *(unset)* | Optional Google OAuth 2.0 Web Client ID. When omitted, `GoogleOAuthProvider` and the Google Sign-In button are cleanly hidden. |

---

## Backend Integration

All Quelo user and administrative requests communicate with the NestJS backend under `/api`:

- **Auth**: `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me`, `PUT /api/auth/me/avatar`
- **Institutions**: `GET /api/quelo/institutions`, `GET /api/quelo/institutions/:id`, `POST /api/quelo/institutions/apply`, `GET/POST /api/quelo/institutions/:id/branches`, `GET/POST /api/quelo/institutions/:id/services`, `GET /api/quelo/institutions/:id/stats`
- **SmartQueue**: `POST /api/quelo/queues/join`, `GET /api/quelo/queues/my-tickets`, `GET /api/quelo/queues/institution/:institutionId`, `POST /api/quelo/queues/service/:serviceId/call-next`, `PUT /api/quelo/queues/:ticketId/status`, `DELETE /api/quelo/queues/:ticketId/cancel`
- **Lost & Found**: `GET/POST /api/quelo/lost-found/items`, `POST /api/quelo/lost-found/items/:itemId/claims`, `GET /api/quelo/lost-found/my-claims`, `GET /api/quelo/lost-found/claims`, `PUT /api/quelo/lost-found/claims/:claimId/review`
- **Platform Admin**: `GET /api/quelo/platform/overview`, `GET/PUT /api/quelo/platform/institutions/*`, `GET/PUT /api/quelo/platform/users/*`, `GET /api/quelo/platform/audit-logs`
- **Uploads**: `POST /api/uploads/images` (multipart `files`)

---

## Authentication & Role Routing

- `ProtectedRoute.jsx` checks `AuthContext` session state (`initializing` renders `QueloSplash` until hydrated) and normalizes roles via `normalizeQueloRole()`:
  - `USER` (and legacy `PASSENGER`) -> `/home`
  - `OPERATOR` (and legacy `DRIVER`) & `INSTITUTION_ADMIN` -> `/institution`
  - `PLATFORM_ADMIN` (and legacy `ADMIN`) -> `/platform`
- Unauthenticated visitors attempting to access protected workspaces are redirected to `/login`.

---

## Progressive Web App (PWA)

Quelo is configured as an installable PWA:

- **Manifest (`public/manifest.webmanifest`)**: `name` & `short_name` set to `Quelo`, `start_url: "/home"`, `display: "standalone"`, `theme_color: "#073B36"`, `background_color: "#F5F8F7"`, with `192x192`, `512x512` (`any maskable`), and SVG icons.
- **Service Worker (`public/sw.js`)**: Registered in production (`import.meta.env.PROD`). Caches the static app shell (`quelo-shell-v2`) with stale-while-revalidate for same-origin static assets and falls back to `/offline.html` on offline navigation failures. **API (`/api`), WebSocket (`/ws`), and dynamic uploads (`/uploads`) are intentionally excluded from caching** so stale queue data is never shown as live.
- **Offline & Install UX (`PwaStatusBanner.jsx`)**: Displays an offline banner with a **Retry** button when `navigator.onLine` is `false`, and a dismissible install prompt when `beforeinstallprompt` fires.

---

## Build & Deployment

| Command | Script | Purpose |
| :--- | :--- | :--- |
| `npm run dev` | `vite` | Start local development server on port `5173`. |
| `npm run lint` | `eslint .` | Run ESLint static checks across `src/`. |
| `npm run build` | `vite build` | Type-transform, code-split, and bundle production assets into `dist/`. |
| `npm run preview` | `vite preview` | Serve the production `dist/` bundle locally (useful for testing the registered PWA service worker). |

**Static Hosting Notes**:
Because Quelo uses client-side routing (`BrowserRouter`), configure your static host (Vercel, Netlify, Nginx, Cloudflare Pages) to rewrite unknown paths to `/index.html` while keeping `/manifest.webmanifest`, `/sw.js`, and `/offline.html` served directly.

---

## Screenshots

| Home Dashboard | SmartQueue Digital Ticket | Lost & Found Gallery |
| :---: | :---: | :---: |
| *Placeholder: `docs/screenshots/home-dashboard.png`* | *Placeholder: `docs/screenshots/smartqueue-ticket.png`* | *Placeholder: `docs/screenshots/lost-found-gallery.png`* |

| Institution Operator Desk | Platform Administration | Mobile PWA Standalone |
| :---: | :---: | :---: |
| *Placeholder: `docs/screenshots/institution-desk.png`* | *Placeholder: `docs/screenshots/platform-admin.png`* | *Placeholder: `docs/screenshots/mobile-pwa.png`* |

---

## Troubleshooting

- **API requests fail or hit the wrong port**: Confirm `VITE_API_URL` in `.env` points to `http://localhost:8080/api` and restart `npm run dev` so Vite reloads environment variables.
- **Uploaded images show broken thumbnails**: Ensure the backend is running and serving `/uploads` on the same host configured in `VITE_API_URL`.
- **Service Worker not registering in `npm run dev`**: By design in `src/contexts/PwaContext.jsx`, `/sw.js` only registers in production mode (`import.meta.env.PROD`) to avoid interfering with Vite HMR. Use `npm run build && npm run preview` to test PWA installation and offline caching locally.
- **Google Sign-In button is not visible**: Google OAuth only renders when `VITE_GOOGLE_CLIENT_ID` is set in `.env`.

---

## Contributing

1. Fork [quelo-frontend](https://github.com/Kaliza-e/quelo-frontend) and create a feature branch (`git checkout -b feat/your-change`).
2. Follow the existing Quelo design tokens in `src/styles/index.css` and notification helpers in `src/services/queloNotify.jsx`.
3. Run `npm run lint` and `npm run build` before opening a pull request.
