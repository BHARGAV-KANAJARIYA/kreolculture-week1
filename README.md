# KreolCulture – Week 1

Three MERN apps. Each has a `Server` (Express + MongoDB) and a `client` (React + Vite).

| App | Folder | Server | Client |
|---|---|---|---|
| Public Website | `Web/public_website` | 5000 | 5173 |
| User Panel | `Web/User-Panel` | 5001 | 5174 |
| Web Admin | `Web/Web-Admin` | 5002 | 5175 |

## One-time setup (PowerShell)
MongoDB must be running locally (or put an Atlas string in each `.env` `MONGO_URI`).

```powershell
cd Web\public_website\Server ; npm install ; npm run seed     # sample stories
cd ..\client ; npm install
cd ..\..\User-Panel\server ; npm install
cd ..\client ; npm install
cd ..\..\Web-Admin\server ; npm install ; npm run seed:admin  # creates the admin account from .env
cd ..\client ; npm install
```

## Run (each in its own terminal)
```powershell
cd Web\public_website\Server ; npm run dev
cd Web\public_website\client ; npm run dev
cd Web\User-Panel\server     ; npm run dev
cd Web\User-Panel\client     ; npm run dev
cd Web\Web-Admin\server      ; npm run dev
cd Web\Web-Admin\client      ; npm run dev
```
Always `cd` into `Server` or `client` first – the `package.json` files live there.

## Features
- **Public Website** – Story feed (`/stories`), Story detail (`/stories/:slug`), loading / empty / error / not-found states, mobile friendly.
  API: `GET /api/health`, `GET /api/stories`, `GET /api/stories/:slug`.
- **User Panel** – Register, Login, protected Home page, Logout.
  API: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`.
- **Web Admin** – Admin-only login and a dashboard (user / admin / story counts).
  API: `POST /api/auth/login`, `GET /api/auth/me`, `GET /api/admin/stats`.

## Note on login
The task says login/shared core is mentor-built. The auth code in `User-Panel/server` and
`Web-Admin/server` (`middleware/auth.js`, `controllers/authController.js`, `models/User.js`) is a
working stand-in so you can test now. When the mentor's shared services are ready, replace those files
and keep the same `/api/auth/*` URLs so the client keeps working.

## Before pushing to GitHub
`.env` files are git-ignored. Never commit them. Use the `.env.example` files as the template.
