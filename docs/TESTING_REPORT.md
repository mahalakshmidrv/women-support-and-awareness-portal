# Testing & QA Report — Women Support and Awareness Portal

**Project:** Samata — Women Support and Awareness Portal (MERN Stack)  
**Date:** December 16, 2026  

---

## 1. Test Environment & Scope

- **Frontend:** React + Vite dev server (`http://localhost:5173`, proxying `/api` to `http://localhost:5000`), verified at Desktop (`1280×800`) and Mobile (`375×812`) viewports in Chromium.
- **Backend Automated Test Suite:** `server/tests/api.test.js` (`node --test`), executing real Express routes, middleware (`authenticateAdmin`, `authorizeAdmin`, `errorHandler`), `bcryptjs`, `jsonwebtoken`, and Mongoose schema validation.
- **Database Scope Note:** `server/.env` (MongoDB Atlas `MONGO_URI`) is not yet configured in this workspace, and `mongod` is not installed locally (`mongodb-memory-server` failed with `spawn UNKNOWN` because npm install scripts are disabled in this environment). Therefore:
  - Backend API tests (`TC-01`–`TC-18`) and full-stack browser QA ran against the real Express/Mongoose/React stack backed by a test-only in-memory Mongoose storage adapter.
  - **Live MongoDB Atlas connectivity and Atlas seeding (`npm run seed`)** could not be executed here and remain **Blocked / Pending** until `server/.env` is populated with your Atlas connection string.
  - A ready-to-import **Postman Collection** (`server/postman/Women_Support_Portal.postman_collection.json`) and **Environment** (`server/postman/Women_Support_Portal.postman_environment.json`) are provided for running the exact same 18 tests in Postman or Newman against your live Atlas-backed server.

---

## 2. Backend API & Validation Test Matrix (`TC-01` to `TC-18`)

| ID | Test Case | Expected Result | Actual Result | Status | Fix Applied |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Admin login with correct credentials (`POST /api/auth/login`) | HTTP `200`, `success: true`, signed JWT returned, `password` omitted | HTTP `200`, returned valid JWT, `role: "admin"`, `password: undefined` | **Pass** | None |
| **TC-02** | Admin login with incorrect credentials (`POST /api/auth/login`) | HTTP `401`, `success: false`, no token issued | HTTP `401`, `"Invalid email or password."`, no token; UI displayed alert | **Pass** | None |
| **TC-03** | Get all resources without login (`GET /api/resources`) | HTTP `200`, public array of resources | HTTP `200`, returned seeded resources array without auth header | **Pass** | None |
| **TC-04** | Get one resource by valid ID (`GET /api/resources/:id`) | HTTP `200`, matching resource object | HTTP `200`, returned resource matching `:id` | **Pass** | None |
| **TC-05** | Get resource using invalid ID (`GET /api/resources/not-a-valid-object-id`) | HTTP `400`, validation error message | HTTP `400`, `{"success":false,"message":"Invalid resource identifier."}` | **Pass** | None |
| **TC-06** | Create a resource with valid admin JWT (`POST /api/resources`) | HTTP `201`, resource persisted and returned with `_id` | HTTP `201` via API & UI; dashboard count incremented (`11 -> 12`) | **Pass** | None |
| **TC-07** | Create a resource without JWT (`POST /api/resources`) | HTTP `401`, unauthorized error | HTTP `401`, rejected by `authenticateAdmin` | **Pass** | None |
| **TC-08** | Update a resource with valid JWT (`PUT /api/resources/:id`) | HTTP `200`, updated fields returned & persisted | HTTP `200` via API & UI; dashboard table reflected updated title | **Pass** | None |
| **TC-09** | Update a resource without JWT (`PUT /api/resources/:id`) | HTTP `401`, unauthorized error | HTTP `401`, rejected by `authenticateAdmin` | **Pass** | None |
| **TC-10** | Delete a resource with valid JWT (`DELETE /api/resources/:id`) | HTTP `200`, deleted from store; subsequent GET returns `404` | HTTP `200` via API & UI `<dialog>`; row removed (`12 -> 11`), GET returned `404` | **Pass** | None |
| **TC-11** | Delete a resource without JWT (`DELETE /api/resources/:id`) | HTTP `401`, unauthorized error | HTTP `401`, rejected by `authenticateAdmin` | **Pass** | None |
| **TC-12** | Search resources by title (`?search=Matru`) | HTTP `200`, returns matching title entries | HTTP `200`; UI filtered to `"Pradhan Mantri Matru Vandana Yojana (PMMVY)"` | **Pass** | None |
| **TC-13** | Search resources by description (`?search=Internal Committees`) | HTTP `200`, returns matching description entries | HTTP `200`; UI filtered to `"Sexual Harassment of Women at Workplace (POSH Act, 2013) & SHe-Box"` | **Pass** | None |
| **TC-14** | Filter resources by category (`?category=Helplines`) | HTTP `200`, returns only `Helplines` resources | HTTP `200`; UI displayed only the 3 `Helplines` records | **Pass** | None |
| **TC-15** | Submit empty forms (Login & Add Resource) | Client validation blocks empty submit; server rejects `{}` with `400` | API returned `400`; Login & Resource forms displayed inline `Error:` messages | **Pass** | None |
| **TC-16** | Submit invalid website URL (`javascript:alert(1)` / `not-a-url`) | Client error message; server returns `400` mentioning URL | API returned `400`; UI displayed `"Enter a valid URL starting with https:// or http:// (or leave blank)."` | **Pass** | None |
| **TC-17** | Submit description shorter than 20 characters (`"Too short"`) | Client error with character count; server returns `400` | API returned `400`; UI displayed `"Description must be at least 20 characters (currently 9)."` | **Pass** | None |
| **TC-18** | Logout & protected admin route access (`/admin/dashboard`, `/api/auth/me`) | `/api/auth/me` returns `401` without JWT; logged-out visit redirects to `/admin/login` | `/api/auth/me` returned `401` unauthenticated, `200` with JWT; visiting `/admin/dashboard` logged out & post-logout redirected to `/admin/login` | **Pass** | None |
| **Extra** | Prevent duplicate admin email accounts | Duplicate email rejected with MongoDB code `11000` | `Admin.create` rejected duplicate email with `code: 11000` | **Pass** | None |

---

## 3. Full-Stack, UX & Responsive QA Checks

| Area | Check Executed | Result | Fix Applied |
| :--- | :--- | :--- | :--- |
| **MongoDB Atlas Cloud Connection** | Attempted check for `server/.env` | **Blocked / Pending** (`server/.env` not configured yet) | Added `server/.env.example` and clear setup instructions |
| **Non-blocking Font Load (`load` timeout)** | Initial headless browser load timed out waiting on `<head>` Google Fonts link in restricted network conditions | **Pass (after fix)** | Moved Google Fonts injection into `window.addEventListener('load', ...)` in `client/src/main.jsx` and removed blocking `<link>` tags from `client/index.html` |
| **Visitor Access & Navigation** | Browsed `/`, `/resources`, `/resources/:id`, clicked category links & `Back to Resources` without login | **Pass** (HTTP `200`, 0 console errors, both images loaded `naturalWidth > 0`) | None |
| **Loading & Error States** | Tested `401` login error alert, inline field validation, and loading indicators | **Pass** (`role="alert"` and `role="status"` rendered cleanly) | None |
| **Desktop Layout (`1280×800`)** | Checked Home, Directory, Details, Admin Login, Admin Dashboard, and Form pages | **Pass** (`1264.8px <= 1280px`, zero horizontal overflow) | None |
| **Mobile Responsiveness (`375×812`)** | Checked Home, Mobile Drawer (`Menu`/`Close`), `/resources?category=Women's Rights`, and `/admin/login` | **Pass** (`360px <= 375px`, zero horizontal overflow, 0 console errors) | None |
| **Production Build** | Ran `npm run build` in `client/` after all edits | **Pass** (`dist/` built cleanly, 41 modules) | Fixed `autocorrect` -> `autoCorrect` React attribute in `ResourceForm.jsx` |

---

## 4. Exact PowerShell Commands to Run Application & Postman Tests

### Step 1: Configure `server/.env` and Seed MongoDB Atlas
```powershell
Copy-Item "server\.env.example" "server\.env"
notepad "server\.env"
```
Set your real `MONGO_URI`, a strong `JWT_SECRET`, and initial admin credentials, then seed MongoDB Atlas:
```powershell
cd server
npm run seed
```

### Step 2: Run the Automated Backend Test Suite
```powershell
cd server
npm test
```

### Step 3: Start Backend & Frontend Servers
**Terminal 1 (Backend on port 5000):**
```powershell
cd server
npm run dev
```

**Terminal 2 (Frontend on port 5173):**
```powershell
cd client
npm run dev
```

### Step 4: Run Postman Tests
- **Option A — Postman Desktop App:**
  1. Open Postman and import `server/postman/Women_Support_Portal.postman_collection.json`.
  2. Import `server/postman/Women_Support_Portal.postman_environment.json` and select **Women Support Portal - Local** in the environment dropdown.
  3. Update `adminEmail` and `adminPassword` in the environment to match `server/.env`.
  4. Click **Run collection** on the collection to execute `TC-01` through `TC-18` in sequence.

- **Option B — Postman CLI (`newman`) from PowerShell:**
  ```powershell
  npx.cmd newman run "server\postman\Women_Support_Portal.postman_collection.json" -e "server\postman\Women_Support_Portal.postman_environment.json"
  ```
