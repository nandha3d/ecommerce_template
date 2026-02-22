---
description: how to run the application
---

To run the application, you need to start both the backend and the frontend.

### 1. Start the Backend (Laravel)
// turbo
1. Open a terminal and run:
```powershell
cd backend
php artisan serve
```
The backend will be available at `http://localhost:8000`.

### 2. Start the Frontend (Vite)
// turbo
1. Open another terminal and run:
```powershell
cd frontend
npm run dev
```
The frontend will be available at `http://localhost:5173`.

> [!NOTE]
> Ensure that your MySQL database is running before starting the backend. I have verified that the `supplepro` database is reachable.
