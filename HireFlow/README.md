# HireFlow – Smart Recruitment & Applicant Tracking System

HireFlow is a full-stack **MERN** (MongoDB Atlas, Express.js, React.js, Node.js) recruitment management platform designed for Administrators, Recruiters, and Candidates to manage jobs, talent profiles, applications, interviews, notifications, and live hiring analytics from one centralized SaaS workspace.

## Author
- **Sushant Sonawane**
- GitHub: [https://github.com/SushantSonawane28](https://github.com/SushantSonawane28)

## Problem Statement & Objectives
Recruiters often juggle spreadsheets, email threads, and scattered resumes, causing lost applicants and slow scheduling. HireFlow centralizes:
- Requisition management with safe archive workflows
- Candidate profiles and resume uploads (PDF/DOC/DOCX)
- Duplicate-guarded application tracking (Table + Kanban pipeline)
- Interview scheduling, rescheduling, and structured feedback
- Role-based dashboards backed purely by real MongoDB aggregations
- CSV reporting exports and in-app notifications

## User Roles & RBAC
| Role | Capabilities |
| :--- | :--- |
| **Admin** | Overview dashboard, User Management (role changes & account activation), Jobs, Candidates, Applications, Interviews, Analytics, Notifications, Settings |
| **Recruiter** | Jobs CRUD & publish/close, Candidates CRUD & resume upload, Applications review/status/notes, Interviews & feedback, Analytics & CSV export |
| **Candidate** | Public self-registration, browse & search open jobs, apply with resume, track application status, view interview schedules, update profile |

> **Security Note:** Public `/api/auth/register` always creates a `candidate` account to prevent privilege escalation. Seeded Admin/Recruiter accounts are initialized via `npm run seed`, and Admins manage roles via User Management.

## Technology Stack
- **Frontend:** React 18, Vite, JavaScript, Tailwind CSS v3, React Router DOM v6, Axios, Lucide React, Recharts
- **Backend:** Node.js, Express.js, Mongoose 8, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `multer`, `helmet`, `cors`, `morgan`
- **Database:** MongoDB Atlas (or local MongoDB)
- **Tools:** VS Code, Code0 VS Code Extension, Postman, Git & GitHub

## Folder Structure
```text
HireFlow/
├── client/                  # React + Vite + Tailwind CSS frontend
│   └── src/
│       ├── components/      # Reusable UI components & modals
│       ├── context/         # AuthContext, ToastContext
│       ├── hooks/           # useDebounce
│       ├── layouts/         # AuthLayout, DashboardLayout
│       ├── pages/           # Overview, Jobs, Candidates, Applications, Interviews, Analytics, Portal, etc.
│       ├── routes/          # AppRoutes, ProtectedRoute, RoleRoute
│       ├── services/        # Axios client & API wrappers
│       └── utils/           # Constants, formatters, CSV helper
├── server/                  # Express + Mongoose REST API
│   ├── config/              # MongoDB connection & Multer upload config
│   ├── controllers/         # Route controllers
│   ├── middleware/          # JWT auth, RBAC, validation, error handler
│   ├── models/              # User, Job, Candidate, Application, Interview, Notification
│   ├── routes/              # REST API routes mounted under /api/*
│   ├── scripts/seed.js      # Realistic sample data seeder
│   ├── services/            # Aggregations, skill match, notifications
│   ├── utils/               # AppError, asyncHandler, tokenUtils
│   └── validators/          # express-validator schemas
└── docs/                    # Postman collection & testing report template
```

## Quick Start (VS Code)

### 1. Install Dependencies
```bash
npm run install-all
```

### 2. Configure Environment Variables
Copy `server/.env.example` to `server/.env` and update `MONGO_URI` and `JWT_SECRET`:
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/hireflow?retryWrites=true&w=majority
JWT_SECRET=your_random_32_plus_char_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
MAX_RESUME_SIZE_MB=5
```
*(In local dev, Vite automatically proxies `/api` and `/uploads` to `http://localhost:5000`, so `client/.env` is optional locally.)*

### 3. Seed Sample Data (Optional, Recommended First Run)
```bash
npm run seed
```
Seeded accounts (password for all: `Password@123`):
- **Admin:** `admin@hireflow.io`
- **Recruiter:** `recruiter@hireflow.io`
- **Candidate:** `candidate@hireflow.io`

### 4. Run Backend & Frontend (Two Terminals in VS Code)
Terminal 1 (Backend API):
```bash
npm run server
```
Terminal 2 (React Frontend):
```bash
npm run client
```
Open **http://localhost:5173** in your browser.

## Core REST API Endpoints
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile`, `PUT /api/auth/change-password`
- **Jobs:** `GET /api/jobs`, `GET /api/jobs/:id`, `POST /api/jobs`, `PUT /api/jobs/:id`, `DELETE /api/jobs/:id` *(safe archive)*
- **Candidates:** `GET /api/candidates`, `GET /api/candidates/:id`, `POST /api/candidates`, `PUT /api/candidates/:id`, `DELETE /api/candidates/:id`, `POST /api/candidates/:id/resume`, `GET/PUT /api/candidates/me`, `POST /api/candidates/me/resume`
- **Applications:** `GET /api/applications`, `POST /api/applications`, `PATCH /api/applications/:id/status`, `POST /api/applications/:id/notes`
- **Interviews:** `GET /api/interviews`, `POST /api/interviews`, `PUT /api/interviews/:id`, `PATCH /api/interviews/:id/feedback`, `DELETE /api/interviews/:id`
- **Dashboard & Analytics:** `GET /api/dashboard/stats`, `GET /api/dashboard/analytics`, `GET /api/dashboard/export-csv`
- **Notifications:** `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`
- **Users (Admin):** `GET /api/users`, `PATCH /api/users/:id/role`, `PATCH /api/users/:id/status`
- **Health:** `GET /api/health`

## Code0 Development Experience (Fill After Actual Usage)
Document 3–5 genuine Code0 VS Code extension sessions here as you work through the codebase:
| # | Task Performed | How Code0 Assisted | Independently Verified | Final Outcome |
| :- | :--- | :--- | :--- | :--- |
| 1 | _Add task_ | _Describe assistance_ | _What you tested/reviewed_ | _Outcome_ |

## Testing Report
Use `docs/HireFlow-Postman-Collection.json` and `docs/TESTING_REPORT_TEMPLATE.md` to record real Postman and browser test results before publishing to GitHub.

## Screenshots
_Add screenshots of Login, Overview Dashboard, Jobs, Applications Kanban, Interviews, Analytics, and Candidate Portal inside `docs/screenshots/`._

## Known Limitations & Future Enhancements
- Local disk resume storage (`server/uploads/resumes/`) is suited for local development; switch to Cloudinary or AWS S3 for ephemeral cloud hosts.
- In-app notifications poll every 30s; future enhancement: real-time updates via Socket.IO.
- Add automated email reminders (Nodemailer) and calendar `.ics` invites for scheduled interviews.
