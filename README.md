# Tabadaya Builders

A full-stack MERN real estate platform for showcasing luxury properties, tracking construction milestones, managing flat inventory and bookings, handling offline site-visit meetups, and administering users across role-based dashboards.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Environment Variables](#environment-variables)
- [Getting Started](#getting-started)
- [Frontend Routes](#frontend-routes)
- [API Reference](#api-reference)
- [Docker](#docker)
- [Security Notes](#security-notes)

## Features

- **Public Storefront**
  - Editorial landing page with hero video, smooth scrolling (Lenis), and motion transitions (Framer Motion)
  - Property catalog, exploration view, and detailed property pages with media galleries and video tours
  - Offline site-visit / meetup scheduling with dual EmailJS notifications (admin alert + visitor auto-reply)
- **Authentication & Role-Based Access Control (RBAC)**
  - JWT authentication with HTTP-only cookie and `Bearer` token support
  - Three-tier access control: public visitors, `manager`, and `admin`
  - Protected routes on both the React frontend and Express API
- **Manager Dashboard (`/manager`)**
  - Project & property management with image/video uploads (Cloudinary with local storage fallback)
  - Construction milestone / project progress updates
  - Flat inventory inspection drawer and booking modal
  - Scheduled site-visit / meetup management
- **Admin Dashboard (`/admin`)**
  - Full property CRUD and media uploads
  - User and manager lifecycle management (create, edit, block/unblock, delete)
  - Meetup inquiry oversight and deletion
- **Automatic Database Seeding**
  - On first connection to an empty database, the backend automatically seeds sample properties, construction milestone updates, and default `admin` and `manager` accounts (see `@Backend/src/db/index.js`).

## Tech Stack

### Frontend (`Tabadaya_Builders/`)
- **Framework:** React 19, Vite 8
- **Routing:** React Router DOM 7
- **Styling:** Tailwind CSS 4 (`@tailwindcss/vite`)
- **Animations & UX:** Framer Motion, Lenis smooth scroll
- **Icons:** Lucide React, React Icons
- **Email Notifications:** EmailJS (`@emailjs/browser`)
- **Linting:** ESLint 10

### Backend (`@Backend/`)
- **Runtime & Framework:** Node.js (ESM), Express 5
- **Database:** MongoDB Atlas / Mongoose 9
- **Auth & Security:** JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `cors`
- **File & Media Handling:** Multer 2, Cloudinary v2 (with local fallback under `public/uploads`)
- **Config:** `dotenv`
- **Dev Server:** `nodemon`

## Project Structure

```text
Tabadaya_Builders/
├── @Backend/                        # Express + MongoDB REST API
│   ├── src/
│   │   ├── app.js                   # Express app, middleware & route mounting
│   │   ├── index.js                 # Entry point (DB connection + server listen)
│   │   ├── constants.js             # DB name constant ("tabadaya_builders")
│   │   ├── db/index.js              # MongoDB connection (SRV + direct fallback) & seeding
│   │   ├── controllers/             # Auth, user, property, projectUpdate, meetup handlers
│   │   ├── middlewares/             # JWT/RBAC auth & Multer upload middleware
│   │   ├── models/                  # Mongoose schemas (User, Admin, Property, ProjectUpdate, Meetup)
│   │   ├── routes/                  # /api/v1/* route definitions
│   │   └── utils/                   # ApiError, ApiResponse, asyncHandler, Cloudinary helper
│   ├── package.json
│   └── package-lock.json
├── Tabadaya_Builders/               # React + Vite frontend
│   ├── public/                      # Static assets (favicon, icons)
│   ├── src/
│   │   ├── assets/                  # Logos, photography & hero section video
│   │   ├── components/              # Navbar, Footer, PropertyCard, ProtectedRoute
│   │   │   └── manager/             # Manager dashboard views, drawer & booking modal
│   │   ├── context/AuthContext.jsx  # Authentication state & token persistence
│   │   ├── lib/emailjs.js           # Dual EmailJS notification helper
│   │   ├── pages/                   # Home, Explore, Properties, PropertyDetails, Contact, Auth, AdminDashboard, ManagerDashboard
│   │   ├── utils/                   # API client, inventory helper, static properties data
│   │   ├── App.jsx                  # Router layout & Lenis initialization
│   │   └── main.jsx                 # React entry point
│   ├── dockerfile                   # Container image for running @Backend
│   ├── index.html
│   ├── vite.config.js
│   ├── eslint.config.js
│   └── package.json
├── .gitignore
└── README.md
```

## Prerequisites

- **Node.js** 20+ and **npm**
- **MongoDB** connection string (MongoDB Atlas or self-hosted)
- *(Optional)* **Cloudinary** account for cloud media storage (falls back to local `@Backend/public/uploads` when unset or failing)
- *(Optional)* **EmailJS** account for contact/meetup email notifications

## Environment Variables

> Both `.env` files are excluded by `.gitignore`. Never commit real credentials to version control.

### Backend (`@Backend/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | Server port (defaults to `8000`) |
| `MONGODB_URL` | Yes* | MongoDB SRV connection string |
| `DIRECT_MONGODB_URL` | No* | Direct replica-set fallback URI if SRV lookup fails (*at least one of `MONGODB_URL` or `DIRECT_MONGODB_URL` is required*) |
| `CORS_ORIGIN` | No | Allowed frontend origin |
| `JWT_SECRET` | Yes (prod) | Secret key for signing/verifying JWTs |
| `JWT_EXPIRY` | No | JWT lifetime (defaults to `7d`) |
| `CLOUDINARY_CLOUD_NAME` | No | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | No | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | No | Cloudinary API secret |
| `BACKEND_URL` | No | Base URL used when generating local upload fallback links (defaults to request host or `http://localhost:8000`) |

### Frontend (`Tabadaya_Builders/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | No | Backend API base URL (defaults to `http://localhost:8000/api/v1`) |
| `VITE_EMAILJS_NOTIFICATION_SERVICE_ID` | No | EmailJS service ID for admin notification emails |
| `VITE_EMAILJS_AUTOREPLY_SERVICE_ID` | No | EmailJS service ID for visitor auto-reply emails |
| `VITE_EMAILJS_NOTIFICATION_TEMPLATE_ID` | No | EmailJS template ID for admin notifications |
| `VITE_EMAILJS_AUTOREPLY_TEMPLATE_ID` | No | EmailJS template ID for visitor auto-replies |
| `VITE_EMAILJS_PUBLIC_KEY` | No | EmailJS public key |

## Getting Started

1. **Clone the repository**

   ```bash
   git clone https://github.com/Forcebhai/Tabadaya_Builders.git
   cd Tabadaya_Builders
   ```

2. **Install and run the backend**

   ```bash
   cd @Backend
   npm install
   # Create @Backend/.env using the table above
   npm run dev
   ```

   For production:

   ```bash
   npm start
   ```

   The API will start on `http://localhost:8000` (or your configured `PORT`). Check `GET /` for the health status response.

3. **Install and run the frontend**

   Open a new terminal from the repository root:

   ```bash
   cd Tabadaya_Builders
   npm install
   # Create Tabadaya_Builders/.env using the table above
   npm run dev
   ```

4. **Frontend build & lint commands**

   ```bash
   npm run build     # Production build to dist/
   npm run preview   # Preview the production build locally
   npm run lint      # Run ESLint across the frontend
   ```

## Frontend Routes

| Route | Component | Access |
| --- | --- | --- |
| `/` | `Home` | Public |
| `/explore` | `Explore` | Public |
| `/properties` | `Properties` | Public |
| `/properties/:id` | `PropertyDetails` | Public |
| `/contact` | `Contact` | Public |
| `/login` | `Auth` | Public |
| `/manager` | `ManagerDashboard` | `admin`, `manager` |
| `/admin` | `AdminDashboard` | `admin` |

## API Reference

All API routes are prefixed with `/api/v1`. Health check is available at `GET /`.

### Auth (`/api/v1/auth`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/register` | Public | Register a new user |
| `POST` | `/login` | Public | Authenticate user and return JWT |
| `POST` | `/logout` | Authenticated | Log out current user |
| `GET` | `/me` | Authenticated | Fetch current authenticated user |

### Users (`/api/v1/users`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/managers` | Public | List active managers for assignment/display |
| `GET` | `/` | `admin` | List all users |
| `POST` | `/` | `admin` | Create a user or manager account |
| `PUT` | `/:id` | `admin` | Update user details |
| `PATCH` | `/:id/block` | `admin` | Toggle user blocked status |
| `DELETE` | `/:id` | `admin` | Delete a user |

### Properties (`/api/v1/properties`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | List properties (supports query filters) |
| `GET` | `/:id` | Public | Get property details by ID |
| `POST` | `/upload-media` | `admin`, `manager` | Upload image/video (`media` multipart field) |
| `POST` | `/` | `admin`, `manager` | Create a property |
| `PUT` | `/:id` | `admin`, `manager` | Update a property |
| `DELETE` | `/:id` | `admin`, `manager` | Delete a property |

### Project Updates (`/api/v1/project-updates`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | List construction updates (optional `propertyId` query) |
| `POST` | `/` | `admin`, `manager` | Post a milestone update |
| `DELETE` | `/:id` | `admin`, `manager` | Delete a milestone update |

### Meetups (`/api/v1/meetups`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/` | Public | Schedule an offline site visit / meetup |
| `GET` | `/` | `admin`, `manager` | List all scheduled meetups |
| `PATCH` | `/:id` | `admin`, `manager` | Update meetup status/notes |
| `DELETE` | `/:id` | `admin` | Delete a meetup record |

## Docker

A Dockerfile for the backend service is included at `Tabadaya_Builders/dockerfile` (based on `node:20-alpine`). Build it from the **repository root** so the `./@Backend` build context resolves properly, and ensure dependencies are available or installed inside the image:

```bash
docker build -f Tabadaya_Builders/dockerfile -t tabadaya-backend .
docker run --env-file @Backend/.env -p 8000:8000 tabadaya-backend
```

## Security Notes

- Always set a strong `JWT_SECRET` in `@Backend/.env` before deploying to production.
- Change the auto-seeded default `admin` and `manager` account passwords immediately after initial setup (`@Backend/src/db/index.js`).
- Restrict CORS origins in `@Backend/src/app.js` for production environments.
- Never commit `.env` files, API keys, or database URIs.
