# Pure Grains - Pre-Deployment Checklist

Use this checklist before deploying to production.

## Environment Files

- [ ] `backend/.env.production` - All values filled in
- [ ] `frontend/.env.production` - All values filled in
- [ ] APP_KEY generated (unique for production)
- [ ] JWT_SECRET generated (unique for production)
- [ ] Razorpay keys configured (currently TEST keys)
- [ ] Database credentials correct
- [ ] Email credentials correct
- [ ] APP_DEBUG=false
- [ ] APP_ENV=production

## Current Configuration

```
Domain: puregrains.animazon.in
Razorpay Key ID: rzp_test_SAWDGjzlq4Lbmg
Razorpay Secret: 08TezjIUsWPKLtYeu7evQKj0
```

## Code Review

- [ ] No hardcoded test credentials in code
- [ ] No console.log statements in production code
- [ ] Error handling in place for all API calls
- [ ] Form validation complete on all forms
- [ ] CSRF protection enabled where needed

## Database

- [ ] All migrations tested locally
- [ ] Seeders reviewed (no test data in production)
- [ ] Admin user credentials secure
- [ ] Database backup plan in place

## Security

- [ ] HTTPS enforced via .htaccess
- [ ] Sensitive files blocked in .htaccess
- [ ] CORS configured for production domain only
- [ ] Rate limiting enabled on auth routes
- [ ] JWT tokens have appropriate TTL
- [ ] Webhook signatures being verified

## Third-Party Services

### Razorpay
- [ ] API keys configured (currently TEST - switch to LIVE for real payments)
- [ ] Webhook URL set to production: `https://puregrains.animazon.in/api/webhook/razorpay`
- [ ] Webhook secret configured
- [ ] All required webhook events enabled

### Email
- [ ] SMTP credentials tested
- [ ] From address matches domain
- [ ] Email templates reviewed

## Performance

- [ ] Frontend build optimized (`npm run build`)
- [ ] Composer dependencies installed without dev packages
- [ ] Laravel caches generated (`config:cache`, `route:cache`, `view:cache`)
- [ ] Images optimized and compressed
- [ ] Gzip compression enabled in .htaccess


## Post-Deployment

- [ ] Run migrations: `php artisan migrate --force`
- [ ] Run seeders: `php artisan db:seed --force`
- [ ] Create storage link: `php artisan storage:link`
- [ ] Optimize: `php artisan optimize`
- [ ] Create admin user: `php artisan db:seed --class=AdminUserSeeder`
- [ ] Set up cron job for scheduler
- [ ] Verify health endpoint: `https://waferking.com/api/health`
- [ ] Test user registration
- [ ] Test product listing
- [ ] Test checkout flow (use test card first if available)
- [ ] Delete setup.php if uploaded

## Monitoring

- [ ] Check `storage/logs/laravel.log` for errors
- [ ] Monitor Razorpay dashboard for failed payments
- [ ] Set up uptime monitoring (optional)

---

## Quick Commands Reference

```bash
# Generate keys (run locally, copy values)
php artisan key:generate --show
php artisan jwt:secret --show

# On server after upload
php artisan migrate --force
php artisan db:seed --force
php artisan storage:link
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan event:cache

# Clear caches if issues
php artisan optimize:clear

# Maintenance mode
php artisan down --secret="bypass-secret"
php artisan up
```
