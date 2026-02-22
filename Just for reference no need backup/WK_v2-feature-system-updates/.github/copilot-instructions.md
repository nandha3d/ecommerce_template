# WaferKings E-commerce Platform - Development Instructions

## Tech Stack

### Backend (Laravel 11 API)
- PHP 8.2+
- Laravel 11 with tymon/jwt-auth
- MySQL 8
- File-based caching, Database queue, File sessions
- RESTful API architecture

### Frontend (React SPA)
- React 18 with TypeScript
- Vite build tool
- Tailwind CSS
- Redux Toolkit for state management
- React Router v6 for routing
- Axios with interceptors
- react-hook-form + zod for forms
- lucide-react, swiper, react-hot-toast

## Project Structure

```
WK_v2/
├── backend/           # Laravel API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   ├── Middleware/
│   │   │   └── Requests/
│   │   ├── Models/
│   │   └── Services/
│   ├── config/
│   ├── database/
│   │   └── migrations/
│   ├── routes/
│   │   └── api.php
│   └── .env
├── frontend/          # React SPA
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── store/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── utils/
│   ├── index.html
│   └── vite.config.ts
└── README.md
```

## Development Guidelines

### API Design
- Use resource controllers for CRUD operations
- Implement proper HTTP status codes
- Use Form Requests for validation
- Return consistent JSON responses

### Authentication
- JWT tokens with short expiry (15 minutes)
- Refresh tokens stored in httpOnly cookies
- Rate limiting on auth endpoints
- Token blacklisting on logout

### Frontend Patterns
- Use Redux Toolkit slices for state
- Axios interceptors for token refresh
- Custom hooks for data fetching
- Zod schemas for form validation

### Database
- Use migrations for schema changes
- Seed data for products
- Soft deletes where appropriate
- Index frequently queried columns

## Environment Setup

### Backend
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan migrate --seed
php artisan serve
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Production Deployment (Hostinger)

### Cron Jobs
```bash
# Scheduler (every minute)
php /path/to/artisan schedule:run >> /dev/null 2>&1

# Queue worker (every minute)
php /path/to/artisan queue:work --stop-when-empty --max-time=50 >> /dev/null 2>&1
```
