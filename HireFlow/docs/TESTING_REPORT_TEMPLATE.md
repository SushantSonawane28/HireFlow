# HireFlow Testing Report (Record Actual Runs Only)

Fill each row only after actually executing the test via Postman or browser.

| ID | Workflow / Endpoint | Expected Result | Actual Result | Status | Date |
| :- | :--- | :--- | :--- | :--- | :--- |
| T01 | `POST /api/auth/register` (new candidate) | `201` + JWT + Candidate profile created | _Pending_ | _Pending_ | |
| T02 | `POST /api/auth/register` (duplicate email) | `409 Conflict` | _Pending_ | _Pending_ | |
| T03 | `POST /api/auth/login` (valid creds) | `200` + JWT token | _Pending_ | _Pending_ | |
| T04 | `POST /api/auth/login` (wrong password) | `401 Unauthorized` | _Pending_ | _Pending_ | |
| T05 | `GET /api/dashboard/stats` (no token) | `401 Unauthorized` | _Pending_ | _Pending_ | |
| T06 | `POST /api/jobs` (as candidate) | `403 Forbidden` | _Pending_ | _Pending_ | |
| T07 | Create/Edit/Archive Job (as recruiter) | Saved to MongoDB & reflected in UI | _Pending_ | _Pending_ | |
| T08 | Add Candidate + upload PDF resume | Saved & resume viewable | _Pending_ | _Pending_ | |
| T09 | Submit Application (candidate) | `201` + Staff notification created | _Pending_ | _Pending_ | |
| T10 | Duplicate Application (same job+candidate) | `409 Conflict` | _Pending_ | _Pending_ | |
| T11 | Update Application Status (Kanban & Table) | Status + History saved + Candidate notified | _Pending_ | _Pending_ | |
| T12 | Schedule Interview & Submit Feedback | Interview saved & feedback visible | _Pending_ | _Pending_ | |
| T13 | Overview Stats & Analytics CSV Export | Real DB counts + downloadable `.csv` | _Pending_ | _Pending_ | |
