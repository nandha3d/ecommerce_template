# WaferKings E-commerce Platform

A full-stack e-commerce platform for WaferKings premium black rice wafers, built with Laravel 11 API backend and React/Vite frontend.

## Tech Stack

### Backend
- **Framework**: Laravel 11 (PHP 8.2+)
- **Authentication**: JWT via tymon/jwt-auth
- **Database**: MySQL 8
- **Payment Gateway**: Razorpay with fraud detection & recovery
- **Fraud Detection**: Multi-layer scoring, velocity tracking, blocked entities
- **Payment Recovery**: Automated recovery emails with 4-hour retry schedule
- **Analytics**: Real-time payment metrics and admin dashboard
- **Caching**: File-based (Hostinger compatible)
- **Queue**: Database driver with cron-based processing
- **Scheduled Tasks**: Laravel scheduler for recovery emails and data cleanup

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: Redux Toolkit
- **Routing**: React Router v6
- **Forms**: react-hook-form + Zod validation
- **HTTP Client**: Axios with interceptors
- **UI Components**: lucide-react, swiper, react-hot-toast

## Project Structure

```
WK_v2/
├── backend/                    # Laravel 11 API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/    # API controllers
│   │   │   │   ├── CheckoutController        # Payment initialization & verification
│   │   │   │   ├── WebhookController         # Razorpay webhooks
│   │   │   │   └── Admin/
│   │   │   │       ├── FraudController       # [NEW] Fraud dashboard & management
│   │   │   │       └── PaymentAnalyticsController  # [NEW] Analytics dashboard
│   │   │   ├── Middleware/    # JWT, Admin, CORS, Rate Limiting
│   │   │   │   └── PaymentRateLimiter.php    # [NEW] Payment endpoint rate limiting
│   │   │   └── Requests/       # Form validation
│   │   ├── Models/             # Eloquent models
│   │   │   ├── Order.php                # Enhanced with IP/user-agent logging
│   │   │   ├── BlockedEntity.php        # [NEW] Fraud detection blocked list
│   │   │   ├── FraudCheck.php           # [NEW] Fraud audit trail
│   │   │   ├── PaymentVelocity.php      # [NEW] Transaction velocity tracking
│   │   │   ├── FailedPayment.php        # [NEW] Failed payment recovery
│   │   │   └── RefundRequest.php        # [NEW] Refund approval workflow
│   │   ├── Services/           # Business logic
│   │   │   ├── PaymentService.php           # Core payment processing
│   │   │   ├── RazorpayService.php          # Razorpay API wrapper
│   │   │   ├── FraudDetectionService.php    # [NEW] Multi-layer fraud scoring
│   │   │   ├── PaymentRecoveryService.php   # [NEW] Recovery email orchestration
│   │   │   └── PaymentAnalyticsService.php  # [NEW] Metrics & reporting
│   │   ├── Mail/               # Email templates
│   │   │   └── PaymentRecoveryMail.php      # [NEW] Recovery email
│   │   └── Console/
│   │       └── Commands/
│   │           ├── ProcessPaymentRecovery.php   # [NEW] Scheduled email sending
│   │           └── CleanupPaymentData.php       # [NEW] Data cleanup scheduler
│   ├── config/                 # Configuration files
│   ├── database/
│   │   ├── migrations/         # Schema migrations
│   │   │   └── 2024_02_02_000001_create_fraud_detection_tables.php  # [NEW]
│   │   └── seeders/            # Test data
│   ├── routes/
│   │   ├── api.php             # API routes (fraud, analytics, payments)
│   │   └── console.php         # Scheduled tasks
│   ├── resources/
│   │   └── views/
│   │       └── emails/
│   │           └── payment-recovery.blade.php   # [NEW] Recovery email template
│   └── .env.example
├── frontend/                   # React 18 SPA
│   ├── src/
│   │   ├── components/         # Reusable React components
│   │   │   ├── layout/         # Layout components
│   │   │   ├── ui/             # UI components (Button, Input, etc.)
│   │   │   └── seo/            # SEO components
│   │   ├── pages/              # Page components
│   │   ├── store/              # Redux Toolkit store
│   │   │   └── slices/         # Redux state slices
│   │   ├── services/           # API services
│   │   │   ├── api.ts          # Axios instance with interceptors
│   │   │   └── checkoutService.ts  # Payment API calls
│   │   ├── hooks/              # Custom React hooks
│   │   ├── types/              # TypeScript type definitions
│   │   └── utils/              # Utility functions
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── package.json
├── docs/
│   └── PAYMENT_MODULE_WORKFLOW.md  # [NEW] Comprehensive payment documentation
└── README.md
```

## Getting Started

### Prerequisites
- PHP 8.2+
- Composer
- Node.js 18+
- MySQL 8
- Razorpay account

### Backend Setup

```bash
cd backend

# Install dependencies
composer install

# Configure environment
cp .env.example .env

# Update .env with your settings:
# - DB_DATABASE, DB_USERNAME, DB_PASSWORD
# - RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET
# - APP_URL, FRONTEND_URL

# Generate keys
php artisan key:generate
php artisan jwt:secret

# Run migrations and seed
php artisan migrate --seed

# Start server
php artisan serve
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env

# Update .env with your settings:
# - VITE_API_URL (default: http://localhost:8000/api)
# - VITE_RAZORPAY_KEY_ID

# Start development server
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT
- `POST /api/auth/logout` - Logout and invalidate token
- `POST /api/auth/refresh` - Refresh JWT token
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - List all products
- `GET /api/products/{slug}` - Get product by slug

### Cart
- `GET /api/cart` - Get cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/{productId}` - Update cart item
- `DELETE /api/cart/{productId}` - Remove cart item
- `DELETE /api/cart` - Clear cart

### Checkout & Payments
- `POST /api/checkout/init` - Initialize checkout (with fraud detection)
- `POST /api/checkout/verify` - Verify payment

### Orders
- `GET /api/orders` - List user orders
- `GET /api/orders/{id}` - Get order details
- `GET /api/track/{orderId}` - Track order (public)

### Webhooks
- `POST /api/webhook/razorpay` - Razorpay payment webhook

### Admin - Fraud Detection (NEW)
- `GET /api/v1/admin/fraud/dashboard` - Fraud statistics dashboard
- `GET /api/v1/admin/fraud/checks` - List fraud checks with filters
- `POST /api/v1/admin/fraud/block` - Add blocked entity (IP/email/card/device)
- `DELETE /api/v1/admin/fraud/unblock/{id}` - Remove blocked entity
- `GET /api/v1/admin/fraud/ip/{ip}` - IP address history and details

### Admin - Payment Analytics (NEW)
- `GET /api/v1/admin/analytics/payments/` - Full dashboard with all metrics
- `GET /api/v1/admin/analytics/payments/realtime` - Real-time metrics (5-min cached)
- `GET /api/v1/admin/analytics/payments/success-rate` - Success rate trends
- `GET /api/v1/admin/analytics/payments/daily` - Daily breakdown (revenue, orders, success)
- `GET /api/v1/admin/analytics/payments/recovery` - Payment recovery statistics
- `GET /api/v1/admin/analytics/payments/refunds` - Refund analysis
- `GET /api/v1/admin/analytics/payments/failures` - Failure analysis and reasons

## Authentication Flow

1. User registers or logs in
2. Backend returns JWT access token (15 min expiry)
3. Refresh token stored in httpOnly cookie (14 days)
4. Frontend stores access token in memory (Redux)
5. Axios interceptor attaches token to requests
6. On 401 TOKEN_EXPIRED, interceptor auto-refreshes
7. On logout, both tokens are invalidated

## Production Deployment (Hostinger)

### Backend
1. Upload to `public_html/api` or subdomain
2. Point document root to `public/`
3. Configure `.env` with production values
4. Run migrations: `php artisan migrate --force`
5. Optimize: `php artisan config:cache && php artisan route:cache`

### Frontend
1. Build: `npm run build`
2. Upload `dist/` to `public_html/`
3. Configure `.htaccess` for SPA routing

### Cron Jobs (Hostinger cPanel)
```bash
# Laravel scheduler (every minute) - Handles:
# - Payment recovery emails (every 4 hours)
# - Data cleanup jobs (daily at 4 AM IST)
* * * * * cd /path/to/backend && php artisan schedule:run >> /dev/null 2>&1

# Queue worker (every minute, stops after 50 seconds)
* * * * * cd /path/to/backend && php artisan queue:work --stop-when-empty --max-time=50 >> /dev/null 2>&1
```

**Scheduled Tasks:**
1. **Payment Recovery** (`payments:process-recovery`) - Every 4 hours
   - Sends recovery emails for failed payments
   - Generates retry links with HMAC tokens
   - Tracks email sending status

2. **Data Cleanup** (`payments:cleanup`) - Daily at 4 AM IST
   - Resets payment velocity counters (older than 24h)
   - Archives old fraud checks (older than 90 days)
   - Deactivates expired blocked entities

## Environment Variables

### Backend (.env)
```env
APP_NAME=WaferKings
APP_ENV=production
APP_DEBUG=false
APP_URL=https://api.yourdomain.com
APP_FRONTEND_URL=https://yourdomain.com

DB_CONNECTION=mysql
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=waferkings
DB_USERNAME=your_user
DB_PASSWORD=your_password

CACHE_DRIVER=file
QUEUE_CONNECTION=database
SESSION_DRIVER=file

JWT_SECRET=your_jwt_secret
JWT_TTL=15

# Razorpay Payment Gateway
RAZORPAY_KEY_ID=rzp_live_xxx
RAZORPAY_KEY_SECRET=xxx
RAZORPAY_WEBHOOK_SECRET=xxx

# Mail Configuration (for recovery emails)
MAIL_MAILER=smtp
MAIL_HOST=smtp.mailtrap.io
MAIL_PORT=587
MAIL_USERNAME=your_username
MAIL_PASSWORD=your_password
MAIL_FROM_ADDRESS=noreply@waferkings.com
```

### Frontend (.env)
```env
VITE_API_URL=https://api.yourdomain.com/api
VITE_RAZORPAY_KEY_ID=rzp_live_xxx
```

**[NEW] Important Notes:**
- **Fraud Detection** is active by default on all checkout endpoints
- **Rate Limiting** enforced: 10 checkout attempts per 5 minutes per IP
- **Recovery Emails** automatically sent for failed payments (1hr, 4hr, 24hr, 72hr schedule)
- **Scheduled Jobs** require cron configuration (see Cron Jobs section)

## Features

### Customer Features
- Browse products with categories and advanced filtering
- Add to cart (works for guests with local storage persistence)
- Secure checkout with Razorpay payment gateway
- **[NEW] Fraud detection** - Real-time transaction scoring to prevent fraud
- **[NEW] Payment recovery** - Automatic emails for failed payments with retry links
- Order tracking by order ID (public)
- User account with order history and refund requests
- Product reviews and ratings
- Search functionality

### Admin Features
- Product CRUD operations with bulk actions
- Order management with payment status tracking
- **[NEW] Fraud Dashboard** - Monitor fraud checks, block suspicious entities, view statistics
- **[NEW] Payment Analytics** - Real-time metrics, success rates, daily breakdown, recovery stats
- **[NEW] Payment Recovery Management** - View and process failed payment recovery emails
- **[NEW] Refund Management** - Approve/reject refund requests with approval workflow
- Dashboard statistics with payment metrics
- User management

### Security Features
- JWT authentication with automatic token refresh
- Rate limiting on checkout endpoints (10/min per IP)
- **[NEW] Fraud Detection System** - Multi-layer scoring (0-100) with immediate blocking
- **[NEW] Blocked Entity Management** - Block IPs, emails, cards, devices by admin
- **[NEW] Velocity Tracking** - Automatic detection of rapid transaction patterns
- **[NEW] IP/User-Agent Logging** - Track all payment attempts for forensics
- **[NEW] Device Fingerprinting** - Ready for integration with device identification
- Timing-safe signature verification (prevents timing attacks)
- Webhook signature verification with HMAC SHA256
- Row locking for race condition prevention

## Payment Security & Recovery (NEW - Feb 2026)

The platform includes comprehensive payment security features:

### 🔴 Fraud Detection (Critical)
- **Multi-layer scoring system** (0-100 score): Allow < 30, Review 30-70, Block > 70
- **Blocked Entity Management**: Block IPs, emails, cards, devices with optional expiry
- **Velocity Tracking**: Automatic detection of rapid transactions (10/IP, 5/email, 3/card per 24h)
- **Risk Factors**: New user accounts, email mismatches, geolocation anomalies
- **Admin Dashboard**: Real-time fraud statistics and entity management
- **Audit Trail**: Complete record of all fraud checks

### 🟠 Payment Recovery (High)
- **Failed Payment Tracking**: Records all failed transactions with failure reasons
- **Recovery Email Campaign**: Automated emails at 1hr, 4hr, 24hr, 72hr post-failure
- **Secure Recovery Links**: HMAC-based tokens for secure payment retry
- **Scheduler**: Automatic email sending every 4 hours

### 🟡 Analytics & Reporting (Medium)
- **Real-time Metrics**: 5-minute cached dashboard with current metrics
- **Success Rate Tracking**: Daily success rates with trend comparison
- **Daily Breakdown**: Revenue, order count, and success by day
- **Fraud Metrics**: Block rates and top risk factors
- **Recovery Analysis**: Recovery success rates and revenue recovered

### 🟡 Refund Management (Medium)
- **Approval Workflow**: pending → approved → processed with admin notes
- **Partial Refunds**: Amount tracking with approval chain

For complete payment flow documentation, see [docs/PAYMENT_MODULE_WORKFLOW.md](docs/PAYMENT_MODULE_WORKFLOW.md)

## License

Proprietary - WaferKings
