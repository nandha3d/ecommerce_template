# WaferKings Authentication & User Management Workflow

## Overview
This document describes the complete authentication flow for the WaferKings application, including registration, login, token management (JWT), profile updates, password management, and address management. The system uses JSON Web Tokens (JWT) for stateless authentication, with a secure cookie-based refresh token mechanism.

---

## Architecture

### Components
- **Frontend**: React (Vite) with Redux Toolkit (`authSlice`).
- **Backend**: Laravel API with `tymon/jwt-auth`.
- **Database**: MySQL (`users`, `addresses` tables).

### Flow Diagram

```mermaid
sequenceDiagram
    participant User
    participant ReactApp as Frontend (React)
    participant API as Backend (Laravel)
    participant DB as Database

    %% Registration
    User->>ReactApp: Enter Sign Up Details
    ReactApp->>API: POST /api/auth/register
    API->>DB: Create User
    API->>API: Generate JWT
    API-->>ReactApp: Return Token + User Data (Set Refresh Cookie)
    ReactApp->>ReactApp: Store Token & User in Redux

    %% Login
    User->>ReactApp: Enter Credentials
    ReactApp->>API: POST /api/auth/login
    API->>DB: Validate User
    alt Valid Credentials
        API->>API: Generate JWT
        API-->>ReactApp: Return Token + User Data (Set Refresh Cookie)
        ReactApp->>ReactApp: Store Token & User in Redux
    else Invalid
        API-->>ReactApp: 401 Unauthorized
    end

    %% Token Refresh
    ReactApp->>API: POST /api/auth/refresh (Cookie: refresh_token)
    alt Valid Refresh Token
        API->>API: Invalidate Old Token (Blacklist)
        API->>API: Generate New Token
        API-->>ReactApp: Return New Token
        ReactApp->>ReactApp: Update Token in Redux
    else Invalid/Expired
        API-->>ReactApp: 401 Unauthorized
        ReactApp->>ReactApp: Logout User
    end
```

---

## File Structure

### Frontend
| File | Purpose |
|------|---------|
| `src/pages/LoginPage.tsx` | Login form UI with react-hook-form + zod validation |
| `src/pages/RegisterPage.tsx` | Registration form UI |
| `src/pages/ProfilePage.tsx` | Profile management (view/edit profile, password change) |
| `src/store/slices/authSlice.ts` | Redux state for auth (user, token, loading) |
| `src/services/authService.ts` | API calls: login, register, logout, refresh, profile, password |
| `src/components/auth/ProtectedRoute.tsx` | Route guard for authenticated-only pages |

### Backend
| File | Purpose |
|------|---------|
| `app/Http/Controllers/AuthController.php` | Auth: register, login, refresh, logout, me, profile, updateProfile, updatePassword |
| `app/Http/Controllers/AddressController.php` | Address CRUD: index, store, show, update, destroy, setDefault |
| `routes/api.php` | Defines `/auth/*`, `/profile`, `/addresses` routes |
| `app/Http/Requests/LoginRequest.php` | Validation for login |
| `app/Http/Requests/RegisterRequest.php` | Validation for registration |
| `app/Http/Requests/UpdateProfileRequest.php` | Validation for profile updates |
| `app/Http/Requests/UpdatePasswordRequest.php` | Validation for password changes |
| `app/Http/Requests/AddressRequest.php` | Validation for address CRUD |
| `app/Models/User.php` | User model with roles (user, admin, it) |
| `app/Models/Address.php` | Address model with default address support |
| `config/jwt.php` | JWT configuration (TTL, secret) |

---

## API Endpoints

### Auth Routes (Public)
| Method | Endpoint | Middleware | Description |
|--------|----------|------------|-------------|
| POST | `/api/auth/register` | `throttle:register` | Register new user |
| POST | `/api/auth/login` | `throttle:login` | Login with credentials |
| POST | `/api/auth/refresh` | — | Refresh JWT token via cookie |
| POST | `/api/auth/logout` | `jwt.auth` | Invalidate token & clear cookie |
| GET | `/api/auth/me` | `jwt.auth` | Get current user info |

### Profile Routes (Authenticated)
| Method | Endpoint | Middleware | Description |
|--------|----------|------------|-------------|
| GET | `/api/profile` | `jwt.auth` | Get user profile |
| PUT | `/api/profile` | `jwt.auth` | Update profile (name, email, phone) |
| PUT | `/api/profile/password` | `jwt.auth` | Change password |

### Address Routes (Authenticated)
| Method | Endpoint | Middleware | Description |
|--------|----------|------------|-------------|
| GET | `/api/addresses` | `jwt.auth` | List all user addresses |
| POST | `/api/addresses` | `jwt.auth` | Create new address |
| GET | `/api/addresses/{address}` | `jwt.auth` | View address detail |
| PUT | `/api/addresses/{address}` | `jwt.auth` | Update address |
| DELETE | `/api/addresses/{address}` | `jwt.auth` | Delete address |
| PATCH | `/api/addresses/{address}/default` | `jwt.auth` | Set as default address |

---

## Detailed Flows

### 1. Registration (`POST /auth/register`)
- **Input**: Name, Email, Phone, Password, Confirm Password.
- **Validation** (via `RegisterRequest`):
  - Email: Unique, valid format.
  - Phone: Unique, 10-15 digits.
  - Password: Min 8 chars, confirmed.
- **Process**: Hash password, create user record, generate JWT.
- **Response**: Access Token (JSON), Refresh Token (HttpOnly Cookie), User Data.

### 2. Login (`POST /auth/login`)
- **Input**: Email, Password.
- **Validation** (via `LoginRequest`): Email required, password required.
- **Process**: `JWTAuth::attempt($credentials)`.
- **Response**: Same as registration.

### 3. Token Management & Refresh (`POST /auth/refresh`)
The system uses a **dual-token strategy** for security:
- **Access Token**: Short-lived (e.g., 60 mins). Sent in `Authorization: Bearer` header.
- **Refresh Token**: Long-lived (e.g., 2 weeks). Stored in `HttpOnly` cookie.
- **Refresh Flow**:
  1. When Access Token expires (401 error), frontend Axios interceptor catches it.
  2. Frontend calls `/refresh` endpoint.
  3. Backend reads `refresh_token` from cookie.
  4. Backend invalidates old token and issues a new pair.
  5. Frontend retries original request with new Access Token.
- **Auto-Retry**: Axios interceptor in `api.ts` automatically handles 401 → refresh → retry queue.

### 4. Profile Management (`GET /profile`, `PUT /profile`)
- **View Profile**: Returns user data (name, email, phone, role, created_at).
- **Update Profile** (via `UpdateProfileRequest`):
  - **Sensitive Changes**: If changing **Email** or **Phone**, `current_password` is required.
  - **Validation**: New email/phone must be unique (ignoring self).
  - **Security Check**: `Hash::check(current_password)` on sensitive field changes.

### 5. Password Update (`PUT /profile/password`)
- **Input**: `current_password`, `password`, `password_confirmation`.
- **Validation** (via `UpdatePasswordRequest`): Current password verified, new password min 8 chars + confirmed.
- **Process**: Verify current password → hash new password → update user record.

### 6. Address Management (CRUD)
- **List Addresses** (`GET /addresses`): Returns all user addresses sorted by default first.
- **Create Address** (`POST /addresses`, via `AddressRequest`):
  - Fields: `name`, `phone`, `address_line_1`, `address_line_2`, `city`, `state`, `pincode`, `is_default`.
  - If `is_default: true`, unsets any existing default address for the user.
- **Update Address** (`PUT /addresses/{id}`): Same validation, ownership check.
- **Delete Address** (`DELETE /addresses/{id}`): Ownership check, soft fails gracefully.
- **Set Default** (`PATCH /addresses/{id}/default`): Sets as default, unsets other defaults.

### 7. Logout (`POST /auth/logout`)
- **Process**:
  1. Invalidates current JWT (add to blacklist).
  2. Clears `refresh_token` cookie (sets expiry to past).
- **Frontend Action**: Clears Redux state and redirects to login.

---

## Role-Based Access Control (RBAC)

### User Roles
| Role | Access Level |
|------|-------------|
| `user` | Customer: browse, cart, checkout, orders, returns, addresses |
| `admin` | Admin panel: products, orders, refunds, CMS, shipping, coupons, users |
| `it` | IT administration: module licenses, system configuration |

### Middleware Stack
| Middleware | Purpose |
|-----------|---------|
| `jwt.auth` (`JwtMiddleware`) | Validates JWT token on protected routes |
| `jwt.refresh` (`JwtRefreshMiddleware`) | Handles token refresh flow |
| `admin` (`AdminMiddleware`) | Checks `user.role === 'admin'` |
| `it` (`ITMiddleware`) | Checks `user.role === 'it'` |
| `role:{role}` (`CheckRole`) | Generic role check middleware |
| `permission:{perm}` (`CheckPermission`) | Permission-based access control |
| `ForceJsonResponse` | Ensures all API responses are JSON |
| `SecurityHeaders` | Adds CSP, X-Frame-Options, X-Content-Type-Options |

---

## Security Measures
- **HttpOnly Cookies**: Refresh tokens not accessible to JavaScript (prevents XSS theft).
- **Secure Flag**: Cookies set with `Secure` flag in production (HTTPS only).
- **SameSite**: Strict/Lax prevents CSRF attacks.
- **Password Hashing**: Bcrypt via Laravel `Hash::make`.
- **Throttling**: Login and Register endpoints rate-limited to prevent brute force.
- **Force JSON**: `ForceJsonResponse` middleware on all API routes.
- **Security Headers**: CSP, X-Frame-Options, X-Content-Type-Options headers.

## Error Handling
| Code | Scenario |
|------|----------|
| 401 | Invalid credentials or expired token |
| 403 | Insufficient role/permissions |
| 422 | Validation errors (email taken, weak password, etc.) |
| 429 | Rate limit exceeded (too many login attempts) |

## Database Schema

### `users`
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `name` | string | Full name |
| `email` | string | Unique email |
| `phone` | string | Unique phone number |
| `password` | string | Bcrypt hash |
| `role` | enum | user, admin, it |
| `email_verified_at` | timestamp | Email verification |

### `addresses`
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `user_id` | bigint | FK to users |
| `name` | string | Recipient name |
| `phone` | string | Contact phone |
| `address_line_1` | string | Street address |
| `address_line_2` | string | Apt/suite/floor (optional) |
| `city` | string | City |
| `state` | string | State |
| `pincode` | string | PIN code |
| `is_default` | boolean | Default address flag |
