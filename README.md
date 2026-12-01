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
  - `internships.html`: Keyword search (`/` shortcut), domain dropdown & quick-pick chips, server-side pagination, **View More Info** modal, and **Register** interest modal on every card.
  - `add-internship.html`: Validated internship creation form (`POST /api/internships`).
  - `manage-internships.html`: Searchable management list with pre-filled Edit modal (`PUT /api/internships/:id`) and confirmation-gated Delete modal (`DELETE /api/internships/:id`).
  - `about.html`: Platform overview, workflow, and stack details.
- **Persistent Light & Dark Theme Switch:** Saved in `localStorage` (`firststep-theme`), available in the navbar across all 5 pages, with smooth CSS transitions and `prefers-reduced-motion` support.
- **Internship Interest Registration:** Every card and detail modal includes a **Register** button that identifies the selected role, validates applicant name, email, and skills, and stores registrations in PostgreSQL without exposing applicant details publicly.
- **Consistent API Responses & Safe Error Handling:** Uses HTTP status codes `200`, `201`, `400`, `404`, and `500` without leaking database credentials or SQL internals.

---

## 4. Updated Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | HTML5, CSS3 (Custom Properties, Grid, Flexbox), Vanilla JavaScript (Fetch API) |
| Backend | Node.js, Express.js, `cors`, `dotenv` |
| Database | Supabase PostgreSQL, `pg` connection pool |
| Tooling | Git, GitHub, Python HTTP Server / VS Code Live Server |

---

## 5. Final Folder Structure

```text
responsive-internship-board/
│
├── frontend/
│   ├── index.html
│   ├── internships.html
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
│   │   └── db.js
│   ├── controllers/
│   │   └── internshipController.js
│   ├── routes/
│   │   └── internshipRoutes.js
│   ├── middleware/
│   │   └── errorHandler.js
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── database/
│   ├── schema.sql
│   └── seed.sql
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
- `cors` (`^2.8.5`)
- `dotenv` (`^16.4.7`)

---

## 7. Supabase PostgreSQL Setup

1. Sign in to [Supabase](https://supabase.com/) and create a **New Project**.
2. Open **SQL Editor** in your Supabase dashboard.
3. Paste the contents of [`database/schema.sql`](database/schema.sql) and click **Run** to create the `internships` and `registrations` tables and indexes.
4. Paste the contents of [`database/seed.sql`](database/seed.sql) and click **Run** to insert 10 fictional sample internships.
5. Open **Project Settings → Database → Connection string (URI)** and copy your PostgreSQL connection string (replacing `[YOUR-PASSWORD]` with your database password).

---

## 8. Database Schema & Seed Instructions

### `internships` Table (`database/schema.sql`)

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
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Last update timestamp |

Includes `UNIQUE (title, company)` so running `database/seed.sql` multiple times (`ON CONFLICT (title, company) DO NOTHING`) will never insert duplicate seed records.

### `registrations` Table (`database/schema.sql`)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `SERIAL` | `PRIMARY KEY` | Registration ID |
| `internship_id` | `INTEGER` | `NOT NULL REFERENCES internships(id) ON DELETE CASCADE` | Selected internship ID |
| `applicant_name` | `VARCHAR(120)` | `NOT NULL` | Applicant's name |
| `applicant_email` | `VARCHAR(180)` | `NOT NULL` | Applicant's email |
| `relevant_skills` | `TEXT` | `NOT NULL` | Relevant skills entered |
| `note` | `TEXT` | Nullable | Optional interest note |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Submission timestamp |

Includes `UNIQUE (internship_id, applicant_email)` to prevent duplicate registrations with the same email for the same role.

---

## 9. Environment File Setup

`backend/.env.example` contains the template variables:

```env
PORT=5000
DATABASE_URL=your_supabase_postgresql_connection_string
CLIENT_URL=http://localhost:5500
```

A placeholder `backend/.env` file is also present with the same keys. Before running with live PostgreSQL persistence, open `backend/.env` and replace `your_supabase_postgresql_connection_string` with your real Supabase URI.

- `backend/.env` is excluded in `.gitignore` so credentials are never committed to Git.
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

| Method | Endpoint | Purpose | Status Codes |
|---|---|---|---|
| `GET` | `/api/health` | Check API and database connectivity | `200`, `500` |
| `GET` | `/api/internships` | List internships (pagination, search, domain filter) | `200`, `400`, `500` |
| `GET` | `/api/internships/meta` | Get total listings, total openings, and distinct domains | `200`, `500` |
| `GET` | `/api/internships/:id` | Get one internship by numeric ID | `200`, `400`, `404`, `500` |
| `POST` | `/api/internships` | Create a new internship record | `201`, `400`, `500` |
| `PUT` | `/api/internships/:id` | Update an existing internship record | `200`, `400`, `404`, `500` |
| `DELETE` | `/api/internships/:id` | Delete an internship record | `200`, `400`, `404`, `500` |
| `POST` | `/api/internships/:id/register` | Register interest in a specific internship | `201`, `400`, `404`, `500` |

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

1. **Database (Supabase):** Run `database/schema.sql` and `database/seed.sql` in the Supabase SQL Editor and copy your PostgreSQL connection URI.
2. **Backend (Render):**
   - Create a **Web Service** with **Root Directory** = `backend`, **Build Command** = `npm install`, **Start Command** = `npm start`.
   - Set environment variables: `DATABASE_URL` (Supabase URI), `CLIENT_URL` (your Vercel frontend URL, e.g., `https://your-app.vercel.app`), and `NODE_ENV=production`.
3. **Frontend (Vercel):**
   - Import the repository with **Root Directory** = `frontend` (`frontend/vercel.json` runs `node build-config.js` and outputs `.`).
   - Add environment variable `API_BASE_URL` = `https://your-backend-service.onrender.com/api` and deploy.
   - `frontend/build-config.js` writes `API_BASE_URL` into `frontend/js/config.js` during the Vercel build without modifying local development behavior.

---

## 18. Learning Outcomes

- Structuring a clean multi-folder full-stack repository (`frontend/`, `backend/`, `database/`).
- Building modular Express routes, controllers, and centralized error middleware.
- Writing PostgreSQL schemas with foreign keys, check constraints, unique constraints, and indexes.
- Preventing SQL injection using parameterized queries (`$1, $2, ...`).
- Delivering accessible modals, form validation, pagination, and persistent Light/Dark themes.
