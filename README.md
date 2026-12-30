# JobTrack — Job Application Tracker (MERN Stack)

A full-stack **MERN** web application built to track job applications, monitor interview stages, and manage your job search efficiently.

## Live Demo

- **Frontend (Vercel):** [https://jobtrack-mern-pi.vercel.app](https://jobtrack-mern-pi.vercel.app)
- **Backend API (Render):** [https://jobtrack-api-9ha0.onrender.com/api/health](https://jobtrack-api-9ha0.onrender.com/api/health)
- **Demo Account:** Click **"Try Demo Account"** on the login page (`demo@jobtrack.app` / `DemoUser123`)

> *Note: The free Render backend may take ~30–50 seconds to wake up on the very first request after inactivity.*

## Features

- **Dashboard & Statistics** — View total applications and counts across `Applied`, `Interview`, `Selected`, and `Rejected` statuses (click any card to filter).
- **Analytics Charts** — Interactive status breakdown donut chart and applications-by-month bar chart powered by Recharts.
- **Interviews & Follow-ups Calendar** — Dedicated `/interviews` page with a monthly application calendar, active interview timeline, 7+ day follow-up reminders, and one-click **"Copy Follow-up Email"** templates.
- **AI Career Tools** — Dedicated `/ai-tools` page with a Cover Letter / Follow-up / Thank-You Email generator (auto-fills from saved applications) and a Resume vs. Job Description Keyword Matcher showing match score % and missing skills.
- **Profile & Settings** — Dedicated `/profile` page with account overview, editable weekly application goal with progress bar, secure password change (`PUT /api/auth/password`), full CSV backup export, and account deletion (`DELETE /api/auth/me`).
- **Toast Notifications** — Real-time feedback for add, edit, delete, status change, and CSV export actions.
- **JWT Authentication** — Secure user registration and login powered by `bcryptjs` and JSON Web Tokens.
- **Full CRUD & Validation** — Add, edit, and delete job applications with both client-side and server-side validation (trimmed required fields, valid status enum, valid dates, and `http://`/`https://` URL checks).
- **Quick Status Updates** — Change application status directly from the dashboard table.
- **Search, Filter & Sort** — Search by company, role, or location; filter by status; sort by newest, oldest, or company name.
- **CSV Export** — Download the currently filtered job applications list as a formatted CSV file directly from the dashboard.
- **Responsive UI** — Desktop table view and mobile card layout styled with Tailwind CSS.

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 19, Vite, Tailwind CSS, React Router, Axios, Lucide Icons |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB Atlas + Mongoose |
| **Auth** | JWT + bcryptjs |
| **Tooling** | Git, GitHub, Postman, Code0 VS Code Extension |

## Project Structure

```text
.
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── applicationController.js
│   │   └── authController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── Application.js
│   │   └── User.js
│   ├── routes/
│   │   ├── applicationRoutes.js
│   │   └── authRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/axios.js
│   │   ├── components/
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## Setup Instructions

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` and add your MongoDB Atlas URI and a strong `JWT_SECRET`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/jobtrack?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_key
CLIENT_URL=http://localhost:5173
```

Start the backend server:

```bash
npm run dev
```

API runs at `http://localhost:5000`.

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend runs at `http://localhost:5173`.

## Demo Account

Click **"Try Demo Account"** on the Login page, or sign in with:

- **Email:** `demo@jobtrack.app`
- **Password:** `DemoUser123`

## API Endpoints

### Health
- `GET /api/health` — Server status check

### Authentication
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Login and receive JWT token
- `GET /api/auth/me` — Get current user *(Protected)*

### Applications *(All Protected — require `Authorization: Bearer <token>`)*
- `GET /api/applications` — List applications (supports `?search=`, `?status=`, `?sort=`)
- `GET /api/applications/stats` — Get dashboard status counts
- `GET /api/applications/:id` — Get single application
- `POST /api/applications` — Create application
- `PUT /api/applications/:id` — Update application
- `DELETE /api/applications/:id` — Delete application

## Code0 AI Development Log

Genuine development activities completed using the **CodeZero AI IDE (`frigga.code0`)** VS Code extension on this repository (provider: OpenRouter · free):

1. **Export to CSV Feature (`frontend/src/pages/Dashboard.jsx`)**
   - *Prompt:* "Add an Export to CSV button on `frontend/src/pages/Dashboard.jsx` that downloads the currently displayed job applications as a CSV file."
   - *Outcome:* Added an **Export to CSV** button next to "Add Application" that exports active search/filter/sort results with proper CSV quoting/escaping (`Company, Role, Status, Applied Date, Salary, Location, Job URL, Notes`) as `job-applications-YYYY-MM-DD.csv`, and verified `npm run build`. (`3m 17s · 199k tokens · 17 tools`)

   ![Code0 Activity 1 - Export to CSV](screenshots/code0-activity-1.png)

2. **Client-Side URL Validation (`frontend/src/components/ApplicationModal.jsx`)**
   - *Prompt:* "Add client-side validation in `frontend/src/components/ApplicationModal.jsx` so that Job Posting URL (if provided) must start with `http://` or `https://`."
   - *Outcome:* Added `/^https?:\/\//` check inside `handleSubmit` before submitting the form (optional field remains valid when empty), and verified `npm run build` exits with code `0`. (`3m 39s · 117k tokens · 7 tools`)

   ![Code0 Activity 2 - URL Validation](screenshots/code0-activity-2.png)

3. **Backend Edge-Case & Validation Review (`backend/controllers/applicationController.js`)**
   - *Prompt:* "Review `backend/controllers/applicationController.js` for edge cases and suggest input validation improvements without modifying files yet."
   - *Outcome:* Identified actionable validation improvements including trimming `company`/`role` before empty checks, upfront `status` validation against `STATUS_VALUES`, `appliedDate` validity check, backend `jobUrl` format validation matching the frontend, pagination for `getApplications`, and explicit handling of unknown `sort` parameters.

   ![Code0 Activity 3 - Backend Code Review](screenshots/code0-activity-3.png)

## Screenshots

### Dashboard
![JobTrack Dashboard](screenshots/dashboard.png)

### Interviews & Follow-ups Calendar
![Interviews and Follow-ups Calendar](screenshots/interviews.jpg)

### AI Career Tools
![AI Career Tools](screenshots/ai-tools.jpg)

### Profile & Settings
![Profile and Settings](screenshots/profile.jpg)

### Add Application Modal
![Add Application Modal](screenshots/add-modal.jpg)

### Login Page (Desktop)
![Login Page Desktop](screenshots/login.jpg)

### Responsive Mobile View
<img src="screenshots/mobile.png" alt="JobTrack Mobile View" width="320" />

## License

MIT

