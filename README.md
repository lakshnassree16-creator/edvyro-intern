# FirstStep – Full-Stack Internship Board

**FirstStep** is a beginner-friendly full-stack Internship Board application built for **EdVyro Full Stack Development Task 2: REST API and Persistent Data**. It connects a multi-page **HTML5, CSS3, and Vanilla JavaScript** frontend to a **Node.js + Express.js** REST API backed by **Supabase PostgreSQL**.

> **Demonstration Disclaimer:** All company names, internship titles, and listings seeded in this project are **fictional demonstration data** created for learning and testing. Registering interest records sample entries in the database for educational demonstration and does not guarantee internship selection or employment.

---

## 1. Project Overview

FirstStep helps learners discover, inspect, create, update, and manage internship opportunities across technical and creative domains while demonstrating predictable REST API design and relational database persistence.

---

## 2. Task Objective

- Design predictable REST API contracts with consistent JSON structures.
- Implement safe Create, Read, Update, and Delete (CRUD) operations using parameterized SQL queries.
- Enforce client-side and server-side input validation.
- Implement server-side pagination, keyword search, and domain filtering.
- Store internship listings and user interest registrations in Supabase PostgreSQL.
- Maintain FirstStep's signature plum (`#30243c`), citrus-lime (`#d8f36a`), coral (`#f28c72`), and lavender (`#eee8f4`) identity across both **Dark Mode** and **Light Mode**.

---

## 3. Features

- **Organized Multi-Page Frontend (`frontend/`):**
  - `index.html`: Hero with illustration, live API statistics, featured internships, and platform overview.
  - `internships.html`: Public browsing with keyword search (`/` shortcut), category dropdown & quick-pick chips (covering Frontend Development, Full Stack Development, Backend Development, Cyber Security, Data Analytics, AI/ML, Cloud Computing, UI/UX Design, Java Development, Python Development, Mobile App Development), server-side pagination, **View More Info** modal, and **Register** application workflow.
  - `login.html`: Student Login and Student Sign Up portal with safe post-login redirect back to the selected internship.
  - `dashboard.html`: Authenticated **Student Dashboard** (`My Applications`) displaying submitted applications and status badges (`Pending`, `Under Review`, `Accepted`, `Rejected`).
  - `admin-login.html`: Dedicated **Admin Login** portal (no public admin signup, no student role escalation).
  - `admin.html`: Protected **Admin Dashboard** for creating, editing, and deleting internship listings, viewing all student applications, and updating application statuses.
  - `add-internship.html`: Admin-protected internship creation form (`POST /api/internships`).
  - `manage-internships.html`: Admin-protected searchable management list with Edit modal (`PUT /api/internships/:id`) and confirmation-gated Delete modal (`DELETE /api/internships/:id`).
  - `about.html`: Platform overview, workflow, and stack details.
- **Persistent Light & Dark Theme Switch:** Saved in `localStorage` (`firststep-theme`), available in the navbar across all pages, with smooth CSS transitions and `prefers-reduced-motion` support.
- **Supabase Authentication & Role-Based Access Control:**
  - Public visitors browse internships without logging in.
  - Clicking **Register** prompts unauthenticated visitors to sign in/sign up as a student and redirects them back to the selected internship.
  - Duplicate student applications for the same internship are prevented at both API and PostgreSQL constraint levels.
  - Note: No email provider is configured in this project yet; applications are persisted in Supabase PostgreSQL and tracked in **My Dashboard** rather than sending email notifications.
- **Consistent API Responses & Safe Error Handling:** Uses HTTP status codes `200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`, and `503` without leaking database credentials or SQL internals.

---

## 4. Updated Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | HTML5, CSS3 (Custom Properties, Grid, Flexbox), Vanilla JavaScript (Fetch API) |
| Backend | Node.js, Express.js, `@supabase/supabase-js`, `cors`, `dotenv` |
| Database & Auth | Supabase PostgreSQL (`pg` pool + Row Level Security) & Supabase Authentication |
| Tooling | Git, GitHub, Python HTTP Server / VS Code Live Server |

---

## 5. Final Folder Structure

```text
responsive-internship-board/
│
├── frontend/
│   ├── index.html
│   ├── internships.html
│   ├── login.html
│   ├── dashboard.html
│   ├── admin-login.html
│   ├── admin.html
│   ├── add-internship.html
│   ├── manage-internships.html
│   ├── about.html
│   │
│   ├── css/
│   │   └── style.css
│   │
│   ├── js/
│   │   ├── config.js
│   │   ├── main.js
│   │   ├── internships.js
│   │   ├── login.js
│   │   ├── dashboard.js
│   │   ├── admin-login.js
│   │   ├── admin.js
│   │   ├── add-internship.js
│   │   ├── manage-internships.js
│   │   └── theme.js
│   │
│   ├── build-config.js
│   ├── vercel.json
│   └── assets/
│       ├── images/
│       │   ├── hero-learning.jpg
│       │   ├── browse-opportunities.jpg
│       │   └── about-platform.jpg
│       └── icons/
│
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   └── supabase.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── applicationController.js
│   │   └── internshipController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── applicationRoutes.js
│   │   └── internshipRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorHandler.js
│   ├── scripts/
│   │   └── setup-admin.js
│   ├── tests/
│   │   └── api.test.js
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── database/
│   ├── schema.sql
│   ├── seed.sql
│   ├── migrations/
│   │   ├── 001_create_profiles_table.sql
│   │   ├── 002_create_applications_table.sql
│   │   ├── 003_add_required_internship_fields.sql
│   │   └── 004_add_rls_policies.sql
│   └── seeds/
│       ├── 001_admin_setup.sql
│       └── 002_sample_internships.sql
│
├── screenshots/
├── README.md
└── .gitignore
```

*Note on visual assets:* Local illustrations in `frontend/assets/images/` (`hero-learning.jpg`, `browse-opportunities.jpg`, `about-platform.jpg`) are custom-generated project visuals stored locally for fast loading without external dependencies.

---

## 6. Prerequisites & Required Dependencies

- **Node.js** (v18 or newer) and **npm**
- **Python 3** (or VS Code **Live Server** extension) to serve `frontend/`
- **Supabase** account (free tier)

Backend npm dependencies (declared in `backend/package.json`):
- `express` (`^4.21.2`)
- `pg` (`^8.13.3`)
- `@supabase/supabase-js` (`^2.49.x`)
- `cors` (`^2.8.5`)
- `dotenv` (`^16.4.7`)

---

## 7. Supabase PostgreSQL & Auth Setup

### Existing Setup (Preserved)
1. Sign in to [Supabase](https://supabase.com/) and open your existing project.
2. Open **SQL Editor** in your Supabase dashboard.
3. Ensure [`database/schema.sql`](database/schema.sql) and [`database/seed.sql`](database/seed.sql) have already been run (do not overwrite them).

### New Migration & Seed Execution Order
Run the following new SQL files in **Supabase SQL Editor** in this exact order:

1. [`database/migrations/001_create_profiles_table.sql`](database/migrations/001_create_profiles_table.sql) — Creates `public.profiles` linked to `auth.users`, auto-creates `'student'` profiles on signup, and blocks user role escalation.
2. [`database/migrations/002_create_applications_table.sql`](database/migrations/002_create_applications_table.sql) — Creates `public.applications` with foreign keys, status checks, indexes, and duplicate prevention (`UNIQUE (internship_id, student_id)`).
3. [`database/migrations/003_add_required_internship_fields.sql`](database/migrations/003_add_required_internship_fields.sql) — Safely adds `is_active`, `created_by`, and category indexes to `public.internships`.
4. [`database/migrations/004_add_rls_policies.sql`](database/migrations/004_add_rls_policies.sql) — Enables Row Level Security and creates policies for `internships`, `profiles`, `applications`, and `registrations`.
5. [`database/seeds/001_admin_setup.sql`](database/seeds/001_admin_setup.sql) — Backfills profile rows for any existing `auth.users` without storing passwords in SQL.
6. [`database/seeds/002_sample_internships.sql`](database/seeds/002_sample_internships.sql) — Inserts additional sample internships across all 11 supported categories (`ON CONFLICT DO NOTHING`).

### One-Time Admin Account Setup
1. Open **Project Settings → API** in Supabase and copy your **Project URL**, **anon public key**, and **service_role secret key**.
2. Add `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` to `backend/.env` (never commit `backend/.env`).
3. Run the one-time setup script from `backend/`:
   ```powershell
   npm run setup:admin
   ```
   This checks whether `ADMIN_EMAIL` already exists in Supabase Auth, creates it once via the Supabase Admin API if missing (never on every server startup), and sets `role = 'admin'` in `public.profiles`.

---

## 8. Database Schema & Seed Instructions

### `internships` Table (`database/schema.sql` + `003_add_required_internship_fields.sql`)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `SERIAL` | `PRIMARY KEY` | Auto-incrementing internship ID |
| `title` | `VARCHAR(150)` | `NOT NULL` | Internship role title |
| `company` | `VARCHAR(150)` | `NOT NULL` | Fictional company name |
| `domain` | `VARCHAR(100)` | `NOT NULL` | Technical domain |
| `location` | `VARCHAR(120)` | `NOT NULL` | City or country |
| `mode` | `VARCHAR(20)` | `NOT NULL`, `CHECK (mode IN ('Remote', 'Hybrid', 'On-site'))` | Work mode |
| `duration` | `VARCHAR(60)` | `NOT NULL` | Internship duration |
| `skills` | `TEXT[]` | `NOT NULL`, `CHECK (cardinality(skills) > 0)` | Required skills array |
| `description` | `TEXT` | `NOT NULL` | Complete internship description |
| `openings` | `INTEGER` | `NOT NULL`, `CHECK (openings > 0)` | Positive number of openings |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Added in migration `003` |
| `created_by` | `UUID` | `REFERENCES public.profiles(id) ON DELETE SET NULL` | Added in migration `003` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Last update timestamp |

Includes `UNIQUE (title, company)` so running `database/seed.sql` and `database/seeds/002_sample_internships.sql` multiple times (`ON CONFLICT (title, company) DO NOTHING`) will never insert duplicate seed records.

### `profiles` Table (`database/migrations/001_create_profiles_table.sql`)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE` | Supabase Auth user ID |
| `email` | `VARCHAR(180)` | `NOT NULL UNIQUE` | User email |
| `full_name` | `VARCHAR(120)` | `NOT NULL DEFAULT ''` | Display name |
| `role` | `VARCHAR(20)` | `NOT NULL DEFAULT 'student'`, `CHECK (role IN ('student', 'admin'))` | Role enforced on server/DB |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Last update timestamp |

### `applications` Table (`database/migrations/002_create_applications_table.sql`)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `SERIAL` | `PRIMARY KEY` | Application ID |
| `internship_id` | `INTEGER` | `NOT NULL REFERENCES public.internships(id) ON DELETE CASCADE` | Selected internship ID |
| `student_id` | `UUID` | `NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE` | Authenticated student ID |
| `applicant_name` | `VARCHAR(120)` | `NOT NULL` | Applicant's name |
| `applicant_email` | `VARCHAR(180)` | `NOT NULL` | Authenticated student email |
| `relevant_skills` | `TEXT` | `NOT NULL` | Relevant skills entered |
| `note` | `TEXT` | Nullable | Optional interest note |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'Pending'`, `CHECK (status IN ('Pending', 'Under Review', 'Accepted', 'Rejected'))` | Application status |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Submission timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Last update timestamp |

Includes `UNIQUE (internship_id, student_id)` to prevent duplicate applications by the same student for the same internship.

### `registrations` Table (`database/schema.sql`)

Preserved from initial schema for backward compatibility (`UNIQUE (internship_id, applicant_email)`).

---

## 9. Environment File Setup

`backend/.env.example` contains the template variables:

```env
PORT=5000
DATABASE_URL=your_supabase_postgresql_connection_string
CLIENT_URL=http://localhost:5500
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
ADMIN_EMAIL=admin@firststepboard.com
ADMIN_PASSWORD=your_strong_temporary_admin_password
```

- `backend/.env` is excluded in `.gitignore` so credentials and `SUPABASE_SERVICE_ROLE_KEY` are never committed to Git or exposed in frontend code.
- If using a local PostgreSQL server without SSL, add `DATABASE_SSL=false` to `backend/.env`.

---

## 10. Backend & Frontend Setup (Windows PowerShell)

### Step 1: Clone and Install Backend Dependencies

```powershell
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd responsive-internship-board
cd backend
npm install
```

### Step 2: Run the Backend Server

From the `backend` folder:

```powershell
npm start
```

The API listens on `http://localhost:5000`.

### Step 3: Run the Frontend

Open a second PowerShell terminal in the project root and serve the `frontend` folder:

```powershell
cd responsive-internship-board\frontend
python -m http.server 5500
```

*(Alternatively, right-click `frontend/index.html` in VS Code and select **Open with Live Server** on port `5500`.)*

Open in your browser:

```text
http://localhost:5500/index.html
```

---

## 11. Complete REST API Documentation

**Base URL (local development):**

```text
http://localhost:5000/api
```

> When deployed, replace `http://localhost:5000/api` with your live backend API URL.

### Endpoints Summary

| Method | Endpoint | Access | Purpose | Status Codes |
|---|---|---|---|---|
| `GET` | `/api/health` | Public | Check API and database connectivity | `200`, `500` |
| `POST` | `/api/auth/signup` | Public | Student signup (always assigns `student` role) | `201`, `400`, `409`, `503` |
| `POST` | `/api/auth/login` | Public | Student login via Supabase Auth | `200`, `400`, `401`, `403`, `503` |
| `POST` | `/api/auth/admin/login` | Public | Predefined admin login (verifies `admin` role) | `200`, `400`, `401`, `403`, `503` |
| `POST` | `/api/auth/refresh` | Public | Refresh Supabase access token | `200`, `400`, `401`, `503` |
| `POST` | `/api/auth/logout` | Public | Clear/acknowledge logout | `200` |
| `GET` | `/api/auth/me` | Authenticated | Return current user profile and role | `200`, `401` |
| `GET` | `/api/internships` | Public | List internships (pagination, search, domain filter) | `200`, `400`, `500` |
| `GET` | `/api/internships/meta` | Public | Get total listings, total openings, domains, and supported categories | `200`, `500` |
| `GET` | `/api/internships/:id` | Public | Get one internship by numeric ID | `200`, `400`, `404`, `500` |
| `POST` | `/api/internships` | Admin | Create a new internship record | `201`, `400`, `401`, `403`, `500` |
| `PUT` | `/api/internships/:id` | Admin | Update an existing internship record | `200`, `400`, `401`, `403`, `404`, `500` |
| `DELETE` | `/api/internships/:id` | Admin | Delete an internship record | `200`, `400`, `401`, `403`, `404`, `500` |
| `POST` | `/api/internships/:id/register` | Student | Submit application for internship `:id` | `201`, `400`, `401`, `403`, `404`, `409`, `500` |
| `POST` | `/api/applications` | Student | Submit application for an internship | `201`, `400`, `401`, `403`, `404`, `409`, `500` |
| `GET` | `/api/applications/my` | Student | List applications belonging to the signed-in student | `200`, `401`, `403`, `500` |
| `GET` | `/api/applications` | Admin | List all student applications (filter by status/search) | `200`, `400`, `401`, `403`, `500` |
| `PATCH` | `/api/applications/:id/status` | Admin | Update status (`Pending`, `Under Review`, `Accepted`, `Rejected`) | `200`, `400`, `401`, `403`, `404`, `500` |

### Consistent Response Format

**Paginated List (`200 OK`):**

```json
{
  "success": true,
  "message": "Internships retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "Frontend Intern",
      "company": "Northstar Studio",
      "domain": "Full Stack Development",
      "location": "India",
      "mode": "Remote",
      "duration": "3 Months",
      "skills": ["HTML", "CSS", "JavaScript"],
      "description": "Build responsive user interfaces, practice accessible semantic markup, and collaborate with mentors on small component features.",
      "openings": 3,
      "created_at": "2026-12-01T06:00:00.000Z",
      "updated_at": "2026-12-01T06:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 5,
    "total": 10,
    "totalPages": 2
  }
}
```

**Single Record (`200 OK` / `201 Created`):**

```json
{
  "success": true,
  "message": "Internship retrieved successfully",
  "data": {
    "id": 1,
    "title": "Frontend Intern",
    "company": "Northstar Studio",
    "domain": "Full Stack Development",
    "location": "India",
    "mode": "Remote",
    "duration": "3 Months",
    "skills": ["HTML", "CSS", "JavaScript"],
    "description": "Build responsive user interfaces, practice accessible semantic markup, and collaborate with mentors on small component features.",
    "openings": 3,
    "created_at": "2026-12-01T06:00:00.000Z",
    "updated_at": "2026-12-01T06:00:00.000Z"
  }
}
```

**Error Response (`400 Bad Request` / `404 Not Found` / `500 Internal Server Error`):**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "Title is required.",
    "Mode must be Remote, Hybrid, or On-site.",
    "Openings must be a positive whole number (1 to 1000)."
  ]
}
```

---

## 12. Pagination, Search & Domain Filter Examples

- **Pagination (`page` default `1`, `limit` default `6`, max `50`):**
  - `GET /api/internships?page=1&limit=5`
  - `GET /api/internships?page=2&limit=5`
- **Keyword Search (matches title, company, domain, location, mode, description, skills):**
  - `GET /api/internships?search=frontend`
- **Domain Filter:**
  - `GET /api/internships?domain=Full%20Stack%20Development`
- **Combined:**
  - `GET /api/internships?page=1&limit=5&search=node&domain=Full%20Stack%20Development`

---

## 13. Registration API (`POST /api/internships/:id/register`)

Registers user interest for internship `:id` without exposing applicant lists publicly.

**Request Body:**

```json
{
  "applicant_name": "Aarav Patel",
  "applicant_email": "aarav@example.com",
  "relevant_skills": "HTML, CSS, JavaScript",
  "note": "Interested in practicing responsive frontend components."
}
```

**Success Response (`201 Created`):**

```json
{
  "success": true,
  "message": "Interest registered for \"Frontend Intern\" at Northstar Studio. Note: This is a demonstration platform and does not guarantee selection or employment.",
  "data": {
    "registration_id": 1,
    "internship_id": 1,
    "internship_title": "Frontend Intern",
    "company": "Northstar Studio",
    "created_at": "2026-12-01T06:50:00.000Z"
  }
}
```

---

## 14. `curl` Command Examples

*(In Windows PowerShell, use `curl.exe` so PowerShell does not alias `curl` to `Invoke-WebRequest`.)*

### GET All Internships (with Pagination)

```powershell
curl.exe "http://localhost:5000/api/internships?page=1&limit=5"
```

### GET Search & Domain Filter

```powershell
curl.exe "http://localhost:5000/api/internships?search=frontend"
curl.exe "http://localhost:5000/api/internships?domain=Full%20Stack%20Development"
```

### GET One Internship

```powershell
curl.exe "http://localhost:5000/api/internships/1"
```

### POST Create Internship

```powershell
curl.exe -X POST "http://localhost:5000/api/internships" `
  -H "Content-Type: application/json" `
  -d "{\"title\":\"Backend Node Intern\",\"company\":\"Cedar Cloud Labs\",\"domain\":\"Full Stack Development\",\"location\":\"Bengaluru\",\"mode\":\"Hybrid\",\"duration\":\"3 Months\",\"skills\":[\"Node.js\",\"Express\",\"PostgreSQL\"],\"description\":\"Assist mentors in developing REST APIs and parameterized SQL queries.\",\"openings\":2}"
```

### PUT Update Internship

```powershell
curl.exe -X PUT "http://localhost:5000/api/internships/1" `
  -H "Content-Type: application/json" `
  -d "{\"title\":\"Frontend Intern\",\"company\":\"Northstar Studio\",\"domain\":\"Full Stack Development\",\"location\":\"India\",\"mode\":\"Remote\",\"duration\":\"4 Months\",\"skills\":[\"HTML\",\"CSS\",\"JavaScript\",\"Accessibility\"],\"description\":\"Updated description covering responsive UI and accessibility checks.\",\"openings\":4}"
```

### DELETE Internship

```powershell
curl.exe -X DELETE "http://localhost:5000/api/internships/1"
```

### POST Register Interest

```powershell
curl.exe -X POST "http://localhost:5000/api/internships/1/register" `
  -H "Content-Type: application/json" `
  -d "{\"applicant_name\":\"Aarav Patel\",\"applicant_email\":\"aarav@example.com\",\"relevant_skills\":\"HTML, CSS, JavaScript\",\"note\":\"Excited to learn.\"}"
```

---

## 15. Input Validation & Error Handling

- **Internship validation (`POST` / `PUT`):**
  - `title` (2–150 chars), `company` (2–150 chars), `domain` (2–100 chars), `location` (2–120 chars), `duration` (2–60 chars), `description` (10–2000 chars).
  - `mode` must be `Remote`, `Hybrid`, or `On-site`.
  - `openings` must be a positive integer (`1`–`1000`).
  - `skills` must contain 1–15 non-empty skills.
- **Registration validation (`POST /api/internships/:id/register`):**
  - `applicant_name` (2–120 chars), valid `applicant_email` (max 180 chars), `relevant_skills` (2–300 chars), optional `note` (max 1000 chars).
- **ID & Error Protection:**
  - Non-numeric `:id` or invalid pagination returns `400 Bad Request`.
  - Missing records return `404 Not Found`.
  - Centralized `errorHandler.js` catches invalid JSON (`400`) and unexpected errors (`500`) without exposing database credentials or SQL queries.

---

## 16. Screenshots

Add your verified screenshots to `screenshots/` after running the project with your live Supabase database:
- `screenshots/home-dark.png`
- `screenshots/browse-light.png`
- `screenshots/manage-crud.png`

---

## 17. Deployment Instructions (Vercel + Render + Supabase)

1. **Database & Auth (Supabase):**
   - Run `database/schema.sql` and `database/seed.sql` if setting up fresh, then run the new SQL files in exact order:
     1. `database/migrations/001_create_profiles_table.sql`
     2. `database/migrations/002_create_applications_table.sql`
     3. `database/migrations/003_add_required_internship_fields.sql`
     4. `database/migrations/004_add_rls_policies.sql`
     5. `database/seeds/001_admin_setup.sql`
     6. `database/seeds/002_sample_internships.sql`
   - Run `npm run setup:admin` once in `backend/` with `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` configured in `backend/.env` to provision the predefined administrator account.
2. **Backend (Render):**
   - Keep the existing **Web Service** with **Root Directory** = `backend`, **Build Command** = `npm install`, **Start Command** = `npm start`.
   - Ensure environment variables are set:
     - Existing: `DATABASE_URL`, `CLIENT_URL` (your Vercel frontend URL, e.g., `https://your-app.vercel.app`), `NODE_ENV=production`
     - New: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (only if running admin setup/admin operations on backend)
3. **Frontend (Vercel):**
   - Keep the existing project with **Root Directory** = `frontend` (`frontend/vercel.json` runs `node build-config.js` and outputs `.`).
   - Keep existing `API_BASE_URL` = `https://your-backend-service.onrender.com/api` (no new Vercel environment variables are required because Supabase Auth keys stay on the backend).
   - `frontend/build-config.js` writes `API_BASE_URL` into `frontend/js/config.js` during the Vercel build without modifying local development behavior.

---

## 18. Learning Outcomes

- Structuring a clean multi-folder full-stack repository (`frontend/`, `backend/`, `database/`).
- Building modular Express routes, controllers, and centralized error middleware.
- Writing PostgreSQL schemas with foreign keys, check constraints, unique constraints, and indexes.
- Preventing SQL injection using parameterized queries (`$1, $2, ...`).
- Delivering accessible modals, form validation, pagination, and persistent Light/Dark themes.
