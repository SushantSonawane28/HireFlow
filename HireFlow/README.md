# HireFlow — MERN Stack Applicant Tracking System (ATS)

**HireFlow** is a full-stack, role-based **Applicant Tracking System (ATS)** built with the **MERN stack (MongoDB, Express.js, React, Node.js)**. It streamlines the end-to-end hiring pipeline — from job posting and candidate management to interview scheduling, feedback tracking, analytics dashboards, and a dedicated candidate self-service portal.

---

## Live Demo & Screenshots

- **Live Frontend:** `https://hireflow-xxxx.onrender.com](https://hireflow-xxxx.onrender.com` _(replace with your actual Render Static Site URL)_
- **Live Backend API:** `https://hireflow-api-e0c2.onrender.com`
- **Health Check:** `https://hireflow-api-e0c2.onrender.com/api/health`
- **Demo Password (Seeded Accounts):** `Password@123`

> **Note:** The backend is hosted on Render's free tier, so the first request after inactivity may take 20–30 seconds to wake up.

### Screenshots

_(Add your screenshots inside a `docs/screenshots/` folder and update the paths below)_

- **Login & Overview Dashboard:** `docs/screenshots/dashboard.png`
- **Jobs & Applications Pipeline:** `docs/screenshots/applications.png`
- **Interview Scheduling & Feedback:** `docs/screenshots/interviews.png`
- **Analytics & Candidate Portal:** `docs/screenshots/analytics.png`

---

## Features & Functionality

- **Authentication & Role-Based Access Control (RBAC):** Secure JWT authentication with protected frontend routes and role-specific views/permissions (Admin, Recruiter, Interviewer, Candidate).
- **Job Management:** Create, edit, view, filter, and manage job openings with detailed job views.
- **Candidate Management & Self-Service Portal:** Add/edit candidate profiles, upload and manage resumes, and let candidates track their application status through the Candidate Portal.
- **Applications Pipeline:** Track candidate applications across hiring stages with filtering, search (debounced), and pagination.
- **Interview Scheduling & Feedback:** Schedule interviews, assign interviewers, and submit structured interview feedback via modals.
- **Overview & Analytics Dashboard:** Real-time hiring metrics, stat cards, and exportable CSV reports.
- **Notifications & User Management:** In-app notifications for key hiring updates and admin-level user management.
- **UX Polish:** Loading skeletons, empty/error states, confirmation dialogs, and toast notifications.

---

## Technologies Used

### Frontend (`HireFlow/client`)

- **React** (with Vite)
- **Tailwind CSS** & PostCSS
- **Context API** (`AuthContext`, `ToastContext`)
- **Custom Hooks** (`useDebounce`) & Modular Service Layer (`api.js` + resource services)

### Backend (`HireFlow/server`)

- **Node.js** & **Express.js**
- **MongoDB Atlas** & **Mongoose** (ODM)
- **JWT (JSON Web Tokens)** for authentication
- **Multer** for resume file uploads
- **Request Validation & Centralized Error Handling** middleware

### DevOps & Tooling

- **Git & GitHub** for version control
- **Render** (Web Service for Backend API + Static Site for Frontend)
- **Postman** (`docs/HireFlow-Postman-Collection.json`) for API testing

---

## Application Architecture

HireFlow follows a clean **Client–Server (3-Tier)** architecture with a clear separation of concerns:

```text
HireFlow/
├── client/                  # React + Vite frontend (SPA)
│   └── src/
│       ├── components/      # Reusable UI components & modals
│       ├── context/         # Auth & Toast global state
│       ├── hooks/           # Custom React hooks (useDebounce)
│       ├── layouts/         # AuthLayout & DashboardLayout
│       ├── pages/           # Feature pages (Overview, Jobs, Candidates, etc.)
│       ├── routes/          # AppRoutes, ProtectedRoute, RoleRoute
│       ├── services/        # Axios/API service wrappers
│       └── utils/           # Constants, formatters, CSV export
│
├── server/                  # Node.js + Express REST API
│   ├── config/              # MongoDB connection & Multer upload config
│   ├── controllers/         # Request handlers for each module
│   ├── middleware/          # Auth, RBAC role check, validation & error handling
│   ├── models/              # Mongoose schemas (User, Job, Candidate, Application, Interview, Notification)
│   ├── routes/              # Express route definitions (/api/*)
│   ├── scripts/             # Database seed script (seed.js)
│   ├── services/            # Business logic (dashboard, notifications)
│   ├── utils/               # AppError, asyncHandler, tokenUtils
│   └── validators/          # Request payload validators
│
└── docs/                    # Postman collection & testing report template
```
