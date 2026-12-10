# PulseWorks AI – Tasks Module

A simple task-management application built with React, Express and MongoDB. This version contains **Tasks only**. User, login, role, admin and authentication modules have been removed.

## Requirements
- Node.js (LTS) and npm
- MongoDB running locally

## Run the backend
```powershell
cd backend
npm install
npm run dev
```
Backend: http://localhost:3000

## Run the frontend (new terminal)
```powershell
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal (usually http://localhost:5173).

## MongoDB
The backend connects to `mongodb://127.0.0.1:27017/pulseworksai`. The collection is `tasks`. Change `MONGO_URI` in `backend/.env` if your existing database uses a different connection string.

## Task fields
- title (required, 3–120 characters)
- description (optional)
- status: To do / Doing / Done
- priority: Low / Medium / High
- dueDate (optional)

## CRUD API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/tasks` | Get all tasks |
| GET | `/api/tasks/:id` | Get one task |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

No authentication or user endpoints are included.
