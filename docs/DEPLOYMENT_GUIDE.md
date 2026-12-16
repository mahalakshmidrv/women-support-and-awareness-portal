# Deployment Guide — MongoDB Atlas, Render & Vercel (Free Tier)

This guide covers deploying **Samata — Women Support and Awareness Portal** using free-tier cloud hosting:
- **Database:** MongoDB Atlas (`M0` Free Sandbox)
- **Backend API:** Render (`Free` Web Service)
- **Frontend SPA:** Vercel (`Hobby` Free Plan)

> **Cost Notice & Warning:** Stay strictly on **MongoDB Atlas M0 (Free)**, **Render Free**, and **Vercel Hobby (Free)**—do not enable paid add-ons, autoscaling, or paid instance upgrades. Note that **Render's Free Web Service spins down after 15 minutes of inactivity**, causing the first request after idle to take ~30–50 seconds to wake up. If Render or Vercel prompts for payment or changes free-tier availability, pause and evaluate alternatives (such as Koyeb Free / Railway trial / Netlify Free) rather than subscribing to a paid plan.

---

## Step 1: Configure MongoDB Atlas (Free M0)

1. Sign in to [MongoDB Atlas](https://cloud.mongodb.com) and create a **Free M0** cluster.
2. Under **Database Access**, create a dedicated database user with **Read and write to any database** (or scoped to `women-support-portal`). Store the username and strong password safely—never commit them.
3. Under **Network Access**:
   - Because Render Free Web Services use dynamic outbound IP addresses, add `0.0.0.0/0` (**Allow Access from Anywhere**) in MongoDB Atlas Network Access so Render can reach your cluster.
   - Rely on strong database user credentials + TLS (`mongodb+srv://`) for access control.
4. Under **Database -> Connect -> Drivers**, copy your connection string:
   ```text
   mongodb+srv://<db_username>:<db_password>@<cluster-url>/women-support-portal?retryWrites=true&w=majority
   ```

---

## Step 2: Push Code to GitHub (Verify No Secrets)

Confirm `.gitignore` prevents `.env` files from being committed:
```powershell
git init
git add .
git status
```
Ensure `server/.env` and `client/.env` do **not** appear in `git status`. Commit and push to a GitHub repository.

---

## Step 3: Deploy Express Backend to Render (Free Tier)

You can use the included Blueprint file (`render.yaml`) or create the Web Service manually in Render:

1. In [Render Dashboard](https://dashboard.render.com), click **New -> Web Service** and connect your GitHub repository.
2. Configure the service settings:
   - **Instance Type:** `Free` (`$0/month`)
   - **Root Directory:** `server`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Add **Environment Variables** in Render (never paste real values into git):
   - `NODE_ENV` = `production`
   - `MONGO_URI` = `mongodb+srv://<db_username>:<db_password>@<cluster-url>/women-support-portal?retryWrites=true&w=majority`
   - `JWT_SECRET` = *(generate a 64-character random hex/base64 secret)*
   - `JWT_EXPIRES_IN` = `1d`
   - `CLIENT_ORIGIN` = `http://localhost:5173` *(update this to your Vercel URL once Step 4 finishes)*
4. Deploy and copy your Render URL (e.g., `https://samata-women-portal-api.onrender.com`).
5. Verify `/api/health` responds with `200`:
   ```powershell
   Invoke-RestMethod -Uri "https://<your-render-service>.onrender.com/api/health"
   ```

---

## Step 4: Deploy React Frontend to Vercel (Free Hobby Plan)

`client/vercel.json` is pre-configured with SPA rewrites so direct visits or browser refreshes on `/resources`, `/resources/:id`, `/admin/login`, and `/admin/dashboard` resolve to `index.html` instead of `404`.

1. In [Vercel Dashboard](https://vercel.com), click **Add New -> Project** and import your GitHub repository.
2. Configure the project:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `client`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add **Environment Variable** in Vercel:
   - `VITE_API_URL` = `https://<your-render-service>.onrender.com/api`
4. Deploy on the **Hobby (Free)** plan and copy your Vercel URL (e.g., `https://samata-women-portal.vercel.app`).

---

## Step 5: Connect CORS & Seed Production Admin Securely

1. **Update Production CORS on Render:**
   - Open your Render service -> **Environment**, and set:
     `CLIENT_ORIGIN=https://<your-vercel-app>.vercel.app`
     *(If using a custom domain as well, separate multiple origins with commas and no spaces.)*
   - Save and let Render redeploy.

2. **Create or Change the Production Admin Account Securely (Never Use Dev Credentials):**
   - Do **not** use `ChangeThisStrongPassword123!` in production.
   - From your local terminal (temporarily pointing a local `.env` or one-off shell variables to your production `MONGO_URI`, without committing anything) OR via Render Shell:
     ```powershell
     cd server
     $env:MONGO_URI="mongodb+srv://<db_username>:<db_password>@<cluster-url>/women-support-portal?retryWrites=true&w=majority"
     $env:ADMIN_NAME="Portal Curator"
     $env:ADMIN_EMAIL="curator@yourdomain.org"
     $env:ADMIN_PASSWORD="Your-Unique-16+-Char-Passphrase!"
     npm run seed
     ```
   - To **rotate/change** an existing production admin's password later:
     ```powershell
     cd server
     $env:MONGO_URI="mongodb+srv://<db_username>:<db_password>@<cluster-url>/women-support-portal?retryWrites=true&w=majority"
     $env:ADMIN_EMAIL="curator@yourdomain.org"
     $env:ADMIN_PASSWORD="New-Unique-16+-Char-Passphrase!"
     npm run admin:rotate
     ```
   - Clear temporary shell variables afterward:
     ```powershell
     Remove-Item Env:MONGO_URI, Env:ADMIN_PASSWORD, Env:ADMIN_NAME, Env:ADMIN_EMAIL -ErrorAction SilentlyContinue
     ```

---

## Step 6: Live URL Verification Checklist

After both Render and Vercel finish deploying, test the live website end-to-end:
1. Open `https://<your-vercel-app>.vercel.app` in a fresh browser window (incognito/logged out).
2. Confirm resources load from MongoDB Atlas, search by title/description works, category filtering works, and `/resources/:id` opens cleanly (and survives a hard page refresh).
3. Open `/admin/login`, attempt an invalid password (`401` error shown), then sign in with your production admin credentials.
4. On `/admin/dashboard`, create a test resource, edit it, verify it appears on the public `/resources` page, delete it, and click **Logout**.
5. Verify `/admin/dashboard` redirects to `/admin/login` after logout.

---

## Troubleshooting

| Symptom | Likely Cause | Fix |
| :--- | :--- | :--- |
| **CORS policy error in browser console** | `CLIENT_ORIGIN` on Render does not match Vercel URL | Set `CLIENT_ORIGIN` in Render Environment to exact `https://<app>.vercel.app` (no trailing slash needed; `app.js` strips trailing slashes automatically). |
| **`Unexpected non-JSON response from API`** | `VITE_API_URL` missing or wrong on Vercel | Set `VITE_API_URL=https://<service>.onrender.com/api` in Vercel Project Settings -> Environment Variables and trigger a **Redeploy** (Vite bakes `VITE_*` variables at build time). |
| **First load takes ~40 seconds** | Render Free tier cold start after 15 min idle | Wait for the initial `/api/resources` or `/api/health` response; subsequent requests are fast while warm. |
| **404 on browser refresh at `/resources` or `/admin/login`** | Missing SPA rewrite rules | Confirm `client/vercel.json` is committed inside `client/` and Root Directory on Vercel is `client`. |
| **MongoDB connection timeout on Render** | Atlas Network Access blocks Render IP | Add `0.0.0.0/0` in MongoDB Atlas -> Network Access and verify `<db_password>` in `MONGO_URI` is URL-encoded if it contains special characters (`@`, `:`, `/`). |
