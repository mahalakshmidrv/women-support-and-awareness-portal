# Samata — Women Support and Awareness Portal

A full-stack **MERN** (MongoDB Atlas, Express.js, React.js, Node.js) public information portal built to provide barrier-free, verified access to women's legal rights, government welfare schemes, emergency helplines, and support organizations, paired with a JWT-protected administrator dashboard for content curation.

---

## Project Overview

**Samata** bridges the gap between fragmented civic information and people who need reliable support quickly. Designed with a calm, high-contrast editorial interface (warm ivory, deep burgundy, forest green, and serif/sans-serif typography), the portal allows any visitor to search, filter, and read verified support resources without creating an account, while authorized administrators securely manage all published records in MongoDB Atlas.

---

## Problem Statement

Reliable information regarding women's legal protections, government welfare benefits, 24-hour emergency helplines, and recognized support organizations is frequently scattered across disparate ministry portals, dense statutory PDFs, and unverified third-party pages. During urgent or stressful situations, fragmented navigation and login requirements create barriers to accessing timely help, while lack of centralized moderation leads to outdated contact information.

---

## Project Objectives

1. Provide zero-login, friction-free public access to verified women's support resources across desktop and mobile devices.
2. Organize resources into four clear civic pillars: **Women's Rights**, **Government Schemes**, **Helplines**, and **Support Organizations**.
3. Enable fast keyword searching (by title and description) and category filtering backed by MongoDB queries.
4. Build a secure administrator management console protected by `bcrypt` password hashing and `JWT` authentication, supporting full Create, Read, Update, and Delete (CRUD) operations.
5. Enforce strict input validation, semantic HTML accessibility, and responsive CSS across all screens without unnecessary bloat.

---

## Proposed Solution

A three-tier MERN web application separating public awareness from administrative curation:
- **Public Visitor Layer:** Built with React, React Router, and the native Fetch API, giving visitors immediate access to a structured home page, searchable/filterable resource directory, emergency helpline board, and single-resource detail views.
- **Protected Admin Layer:** Authenticated via `POST /api/auth/login` with `bcrypt`-verified passwords and signed JWT tokens, granting access to a protected dashboard (`ProtectedRoute` on the client; `authenticateAdmin` and `authorizeAdmin` middleware on the server) to publish, edit, and delete resources.
- **Database Layer:** Hosted on MongoDB Atlas using Mongoose schemas with field-level validation, enum enforcement, URL checks, and automated creation timestamps.

---

## Target Users

1. **Visitors (Public Users):**
   - Women seeking legal rights awareness, welfare scheme details, emergency phone numbers, or support organizations.
   - Family members, social workers, and community helpers searching on someone's behalf without wanting or needing to register an account.
2. **Administrators (Portal Maintainers):**
   - Authorized content curators responsible for verifying, publishing, updating, and removing portal entries.

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, React Router 7, Fetch API, Responsive CSS3 (Custom Design Tokens) |
| **Backend** | Node.js (>=20), Express.js 5, CORS, `dotenv` |
| **Database** | MongoDB Atlas, Mongoose 9 ODM |
| **Authentication & Security** | `jsonwebtoken` (JWT), `bcryptjs` password hashing, schema & input sanitization |
| **Testing & QA** | Node built-in test runner (`node --test`), Postman v2.1 Collection & Environment |
| **Deployment (Free Tier)** | Vercel (Frontend), Render (Backend), MongoDB Atlas M0 (Database) |

---

## Main Features

- **No-Login Public Access:** Immediate access to all published resources, emergency helplines, and detail pages.
- **Keyword Search & Category Filtering:** Live search matching resource `title` or `description`, combinable with the four category filters and synced with URL query parameters.
- **Editorial Resource Detail Pages:** Dedicated views displaying full descriptions, category tags, clickable `tel:` contact numbers, verified external website links (`rel="noopener noreferrer"`), and publication dates.
- **Secure Admin Authentication:** JWT-based sign-in with `bcrypt` password verification and no public admin registration endpoint.
- **Admin Dashboard & CRUD:** Summary statistics (total and per-category counts), tabular resource management, reusable Add/Edit form with validation, native `<dialog>` delete confirmation, and clean logout.
- **Accessible & Responsive UI:** Semantic landmarks, skip-to-content link, `:focus-visible` outlines, deferred input validation (`:user-invalid`), and mobile drawer navigation.

---

## Visitor and Admin Modules

### 1. Visitor Module (Public)
- **Home Page (`/`):** Editorial hero section, portal introduction, four category navigation panels, recently verified featured resources, 24/7 national helpline directory (`181`, `112`, `7827170170`, `15100`), and practical legal awareness guide.
- **Resources Directory (`/resources`):** Prominent `<search>` bar, category filter tabs, varied lead-plus-grid directory layout, loading state, and empty-state reset.
- **Resource Details (`/resources/:id`):** Complete prose explanation, contact number, external official link, date added, and `Back to Resources` link.

### 2. Admin Module (JWT Protected)
- **Admin Login (`/admin/login`):** Accessible sign-in form with show/hide password toggle and server error feedback.
- **Admin Dashboard (`/admin/dashboard`):** Protected overview showing total/category counts, published resource table, `+ Add Resource`, `Edit`, `Delete` (with modal confirmation), and `Logout`.
- **Add / Edit Resource (`/admin/resources/new`, `/admin/resources/:id/edit`):** Validated form enforcing required title, category enum, minimum 20-character description, optional contact number, and optional valid HTTP/HTTPS URL.

---

## System Architecture

```text
+-------------------------------------------------------------------+
|                   Client Tier (React + Vite SPA)                  |
|  React Router  |  AuthContext  |  Pages  |  Fetch API (api.js)    |
+---------------------------------+---------------------------------+
                                  | HTTPS / JSON REST API
                                  | (Authorization: Bearer <JWT>)
+---------------------------------v---------------------------------+
|                Application Tier (Node.js + Express)               |
|  CORS  |  authenticateAdmin  |  authorizeAdmin  |  errorHandler   |
|  Routes (/api/auth, /api/resources)  -->  Controllers             |
+---------------------------------v---------------------------------+
|                 Data Tier (MongoDB Atlas via Mongoose)            |
|          Collections: `resources`   |   `admins`                  |
+-------------------------------------------------------------------+
```

---

## Database Schema

### Collection: `resources`
| Field | Type | Validation / Constraints |
| :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto-generated primary key |
| `title` | `String` | Required, trimmed, 3–150 characters |
| `category` | `String` | Required enum: `"Women's Rights"`, `"Government Schemes"`, `"Helplines"`, `"Support Organizations"` |
| `description` | `String` | Required, trimmed, 20–4000 characters |
| `contactNumber` | `String` | Optional, trimmed, max 60 characters |
| `websiteLink` | `String` | Optional, trimmed, validated `http://` or `https://` URL when present |
| `dateAdded` | `Date` | Auto-generated (`Date.now`), immutable |

### Collection: `admins`
| Field | Type | Validation / Constraints |
| :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto-generated primary key |
| `name` | `String` | Required, trimmed, 2–100 characters |
| `email` | `String` | Required, unique, lowercase, trimmed, valid email format |
| `password` | `String` | Required, min 8 chars, hashed with `bcryptjs` (`select: false`) |
| `role` | `String` | Required enum: `["admin"]`, default `"admin"` |
| `createdAt` | `Date` | Auto-generated (`Date.now`), immutable |

---

## API Documentation

Base URL (local): `http://localhost:5000/api`

| Method | Endpoint | Access | Description | Query / Body |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server & DB readiness check | — |
| `GET` | `/api/resources` | Public | Fetch all resources (newest first) | Optional `?category=...&search=...` |
| `GET` | `/api/resources/:id` | Public | Fetch single resource by ObjectId | URL param `:id` |
| `POST` | `/api/auth/login` | Public | Authenticate admin & issue JWT | `{ email, password }` |
| `GET` | `/api/auth/me` | Admin (JWT) | Verify active JWT & profile | `Authorization: Bearer <token>` |
| `POST` | `/api/resources` | Admin (JWT) | Create a new resource | `{ title, category, description, contactNumber?, websiteLink? }` |
| `PUT` | `/api/resources/:id` | Admin (JWT) | Update an existing resource | Editable resource fields |
| `DELETE` | `/api/resources/:id` | Admin (JWT) | Delete a resource | URL param `:id` |

---

## Project Folder Structure

```text
Women Support and Awareness Portal/
├── .gitignore
├── README.md
├── render.yaml                             # Render Free Web Service blueprint
├── docs/
│   ├── DEPLOYMENT_GUIDE.md                 # MongoDB Atlas, Render & Vercel guide
│   └── TESTING_REPORT.md                   # Complete QA & Postman test results
├── server/
│   ├── .env.example                        # Placeholder backend env template
│   ├── package.json
│   ├── app.js                              # Express app, CORS, health, routes, error handler
│   ├── server.js                           # Entry point (DB connection + server listen)
│   ├── config/
│   │   └── db.js                           # MongoDB Atlas Mongoose connection
│   ├── controllers/
│   │   ├── authController.js               # loginAdmin, getCurrentAdmin
│   │   └── resourceController.js           # CRUD, search & category filter logic
│   ├── middleware/
│   │   ├── authMiddleware.js               # authenticateAdmin & authorizeAdmin
│   │   └── errorMiddleware.js              # 404 & centralized Mongoose/API error handler
│   ├── models/
│   │   ├── Admin.js                        # Admin schema + bcrypt hashing
│   │   └── Resource.js                     # Resource schema + category/URL validation
│   ├── postman/
│   │   ├── Women_Support_Portal.postman_collection.json
│   │   └── Women_Support_Portal.postman_environment.json
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── resourceRoutes.js
│   ├── seed/
│   │   ├── seedData.js                     # Initial admin + 11 verified resources seed
│   │   └── rotateAdmin.js                  # Secure admin password creation/rotation script
│   └── tests/
│       └── api.test.js                     # Automated 19-case API test suite
└── client/
    ├── .env.example                        # Placeholder frontend env template
    ├── index.html
    ├── package.json
    ├── vercel.json                         # Vercel SPA rewrite & security headers
    ├── vite.config.js                      # Vite dev server & /api proxy
    ├── public/images/                      # Documentary photography assets
    └── src/
        ├── main.jsx
        ├── App.jsx                         # React Router routes
        ├── context/AuthContext.jsx         # Admin JWT state management
        ├── data/verifiedResources.js       # Category constants & metadata
        ├── services/api.js                 # Native Fetch API client
        ├── styles/                         # tokens.css, global.css, layout.css, pages.css
        ├── components/                     # Navbar, Footer, SearchFilterBar, ResourceCard, ResourceForm, ProtectedRoute
        └── pages/                          # HomePage, ResourcesPage, ResourceDetailPage, AdminLoginPage, AdminDashboardPage, AdminResourceFormPage
```

---

## Installation Instructions

### Prerequisites
- Node.js `v20+` and `npm`
- A free **MongoDB Atlas** account

### Clone & Install Dependencies
```powershell
cd "Women Support and Awareness Portal"

# Install backend packages
cd server
npm install

# Install frontend packages
cd ..\client
npm install
```

---

## MongoDB Atlas Configuration Instructions

1. Sign in to [MongoDB Atlas](https://cloud.mongodb.com) and create a free **M0** cluster.
2. Open **Database Access** -> **Add New Database User** and create a username/password with read/write permissions.
3. Open **Network Access** -> **Add IP Address**:
   - For local development, add your current IP address.
   - For cloud hosting on Render, allow `0.0.0.0/0` (Render free services use dynamic outbound IPs).
4. Click **Connect -> Drivers** and copy your `mongodb+srv://` connection string.

---

## Environment Variable Example (Placeholders Only)

Create `server/.env` from `server/.env.example` (never commit `.env` files):

```ini
PORT=5000
MONGO_URI=mongodb+srv://<db_username>:<db_password>@<cluster-url>/women-support-portal?retryWrites=true&w=majority
JWT_SECRET=<replace_with_a_64_char_random_secret>
JWT_EXPIRES_IN=1d
CLIENT_ORIGIN=http://localhost:5173

ADMIN_NAME=Portal Administrator
ADMIN_EMAIL=admin@example.org
ADMIN_PASSWORD=<replace_with_strong_passphrase>
```

For production frontend builds (`client/.env` or Vercel environment settings):

```ini
VITE_API_URL=https://<your-render-service>.onrender.com/api
```

---

## Admin Seed Instructions

1. Populate `server/.env` with your `MONGO_URI` and desired initial admin credentials (`ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`).
2. Run the idempotent seed script:
   ```powershell
   cd server
   npm run seed
   ```
   This creates the initial admin account (password hashed via `bcrypt`, preventing duplicates) and seeds 11 verified Indian government/statutory resources if the `resources` collection is empty.
3. To update/rotate the admin password later:
   ```powershell
   cd server
   npm run admin:rotate
   ```

---

## Commands to Run Frontend and Backend

Open two terminals at the project root:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```powershell
cd server
npm run dev
```

**Terminal 2 — Frontend App (`http://localhost:5173`):**
```powershell
cd client
npm run dev
```

**Production Frontend Build:**
```powershell
cd client
npm run build
```

---

## Testing Procedure

1. **Automated Backend Suite (19 test cases covering auth, JWT guards, CRUD, search, category filter, URL/length validation, and duplicate admin prevention):**
   ```powershell
   cd server
   npm test
   ```
2. **Postman / Newman API Suite:**
   Import `server/postman/Women_Support_Portal.postman_collection.json` and `server/postman/Women_Support_Portal.postman_environment.json` into Postman, or run via CLI:
   ```powershell
   npx.cmd newman run "server\postman\Women_Support_Portal.postman_collection.json" -e "server\postman\Women_Support_Portal.postman_environment.json"
   ```
3. **Full Results:** See [docs/TESTING_REPORT.md](docs/TESTING_REPORT.md) for the complete 18-case QA matrix and desktop/mobile responsiveness verification.

---

## Deployment Instructions

See [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md) for complete step-by-step instructions to deploy for free on **MongoDB Atlas (M0)**, **Render (Free Web Service)** using `render.yaml`, and **Vercel (Free Hobby)** using `client/vercel.json`.

---

## Screenshots

Add captured screenshots of your running application to `docs/screenshots/` before final submission:

| Screen | Recommended Filename | Description |
| :--- | :--- | :--- |
| Home Page (Desktop) | `docs/screenshots/home-desktop.png` | Editorial hero, four category pillars, featured resources, and 24/7 helplines |
| Resources Directory | `docs/screenshots/resources-directory.png` | Search bar, category tabs, and resource listings |
| Resource Details | `docs/screenshots/resource-details.png` | Full resource prose and contact/website sidebar |
| Admin Dashboard | `docs/screenshots/admin-dashboard.png` | Protected table, category counts, and Add/Edit/Delete controls |
| Mobile View (`375px`) | `docs/screenshots/mobile-responsive.png` | Mobile layout with collapsible navigation drawer |

---

## Future Enhancements

- Multi-language support (regional Indian languages such as Hindi, Tamil, Bengali, and Marathi) for wider accessibility.
- District-level filtering so visitors can narrow support organizations and One Stop Centres by state and district.
- Scheduled automated link-health verification for external government and NGO URLs.
- Printable / offline-friendly resource summary sheets for community clinics.

---

## Conclusion

The **Samata — Women Support and Awareness Portal** demonstrates a focused, production-ready MERN stack architecture prioritizing clarity, security, and accessibility. By separating friction-free public discovery from JWT-protected administration and enforcing strict schema validation on every record, the portal delivers a dependable foundation for maintaining verified women's rights, scheme, helpline, and support information.
