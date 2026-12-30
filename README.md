# JobTrack — Job Application Tracker (MERN Stack)

A full-stack **MERN** web application built to track job applications, monitor interview stages, and manage your job search efficiently.

## Features

- **Dashboard & Statistics** — View total applications and counts across `Applied`, `Interview`, `Selected`, and `Rejected` statuses (click any card to filter).
- **JWT Authentication** — Secure user registration and login powered by `bcryptjs` and JSON Web Tokens.
- **Full CRUD** — Add, edit, and delete job applications (company, role, salary, location, status, applied date, job URL, and notes).
- **Quick Status Updates** — Change application status directly from the dashboard table.
- **Search, Filter & Sort** — Search by company, role, or location; filter by status; sort by newest, oldest, or company name.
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

> Add 3–5 genuine activities performed with the **Code0 VS Code Extension** below before submitting.

1. *Activity 1:* (Describe prompt/task & result)
2. *Activity 2:* (Describe prompt/task & result)
3. *Activity 3:* (Describe prompt/task & result)

## Screenshots

### Dashboard
![JobTrack Dashboard](screenshots/dashboard.png)

### Add Application Modal
![Add Application Modal](screenshots/add-modal.jpg)

### Login Page (Desktop)
![Login Page Desktop](screenshots/login.jpg)

### Responsive Mobile View
<img src="screenshots/mobile.png" alt="JobTrack Mobile View" width="320" />

## License

MIT

