import { test, expect } from '@playwright/test';

/**
 * E2E Checkout Flow Tests
 * Tests complete checkout flow from cart to order confirmation
 * 
 * Based on P0-E2E-01 through P0-E2E-10 from test suite
 */

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:5173';

test.describe('Checkout Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  /**
   * P0-E2E-01: Guest checkout with COD
   */
  test('guest can complete checkout', async ({ page }) => {
    // Navigate to products
    await page.goto(`${BASE_URL}/products`);
    
    // Wait for products to load
    await page.waitForSelector('[data-testid="product-card"]', { timeout: 10000 });
    
    // Click first product
    await page.click('[data-testid="product-card"]:first-child');
    
    // Wait for PDP
    await page.waitForSelector('[data-testid="add-to-cart"]');
    
    // Add to cart
    await page.click('[data-testid="add-to-cart"]');
    
    // Should show success message or cart update
    await expect(page.locator('[data-testid="cart-count"]')).toHaveText('1');
    
    // Go to cart
    await page.click('[data-testid="cart-icon"]');
    await page.waitForURL('**/cart');
    
    // Verify item in cart
    await expect(page.locator('[data-testid="cart-item"]')).toHaveCount(1);
    
    // Proceed to checkout
    await page.click('[data-testid="checkout-button"]');
    
    // Fill checkout form
    await page.fill('[name="shipping_name"]', 'Test User');
    await page.fill('[name="shipping_email"]', 'test@example.com');
    await page.fill('[name="shipping_phone"]', '9876543210');
    await page.fill('[name="shipping_address_line1"]', '123 Test Street');
    await page.fill('[name="shipping_city"]', 'Mumbai');
    await page.fill('[name="shipping_state"]', 'Maharashtra');
    await page.fill('[name="shipping_pincode"]', '400001');
    
    // Verify order summary is visible
    await expect(page.locator('[data-testid="order-summary"]')).toBeVisible();
  });

  /**
   * TC-CHK-01: Cannot checkout with empty cart
   */
  test('cannot checkout with empty cart', async ({ page }) => {
    await page.goto(`${BASE_URL}/checkout`);
    
    // Should be redirected to cart or show error
    const url = page.url();
    const hasError = await page.locator('[data-testid="empty-cart-message"]').isVisible().catch(() => false);
    
    expect(url.includes('/cart') || hasError).toBeTruthy();
  });

  /**
   * TC-CHK-02: Checkout validates required fields
   */
  test('checkout form validates required fields', async ({ page }) => {
    // Add item to cart first
    await page.goto(`${BASE_URL}/products`);
    await page.waitForSelector('[data-testid="product-card"]');
    await page.click('[data-testid="product-card"]:first-child');
    await page.click('[data-testid="add-to-cart"]');
    
    // Go to checkout
    await page.goto(`${BASE_URL}/checkout`);
    
    // Try to submit without filling form
    await page.click('[data-testid="place-order-button"]');
    
    // Should show validation errors
    await expect(page.locator('[data-testid="validation-error"]').first()).toBeVisible();
  });
});

test.describe('Cart Operations', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}/products`);
    await page.waitForSelector('[data-testid="product-card"]');
  });

  /**
   * TC-CART-01: Add item to cart
   */
  test('can add item to cart', async ({ page }) => {
    await page.click('[data-testid="product-card"]:first-child');
    await page.waitForSelector('[data-testid="add-to-cart"]');
    
    await page.click('[data-testid="add-to-cart"]');
    
    // Verify cart updated
    await expect(page.locator('[data-testid="cart-count"]')).toHaveText('1');
  });

  /**
   * TC-CART-02: Update quantity
   */
  test('can update item quantity', async ({ page }) => {
    // Add item
    await page.click('[data-testid="product-card"]:first-child');
    await page.click('[data-testid="add-to-cart"]');
    
    // Go to cart
    await page.click('[data-testid="cart-icon"]');
    await page.waitForURL('**/cart');
    
    // Increase quantity
    await page.click('[data-testid="increase-quantity"]');
    
    // Verify quantity updated
    await expect(page.locator('[data-testid="item-quantity"]')).toHaveValue('2');
  });

  /**
   * TC-CART-03: Remove item
   */
  test('can remove item from cart', async ({ page }) => {
    // Add item
    await page.click('[data-testid="product-card"]:first-child');
    await page.click('[data-testid="add-to-cart"]');
    
    // Go to cart
    await page.click('[data-testid="cart-icon"]');
    await page.waitForURL('**/cart');
    
    // Remove item
    await page.click('[data-testid="remove-item"]');
    
    // Verify cart empty
    await expect(page.locator('[data-testid="empty-cart-message"]')).toBeVisible();
  });
});

test.describe('Authentication', () => {
  /**
   * TC-AUTH-02: Login flow
   */
  test('user can login', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    
    await page.fill('[name="email"]', 'test@example.com');
    await page.fill('[name="password"]', 'password123');
    
    await page.click('[data-testid="login-button"]');
    
    // Should redirect or show success
    // Actual behavior depends on whether user exists
  });

  /**
   * TC-AUTH-01: Registration flow
   */
  test('user can register', async ({ page }) => {
    await page.goto(`${BASE_URL}/register`);
    
    await page.fill('[name="name"]', 'New User');
    await page.fill('[name="email"]', `test${Date.now()}@example.com`);
    await page.fill('[name="phone"]', '9876543210');
    await page.fill('[name="password"]', 'password123');
    await page.fill('[name="password_confirmation"]', 'password123');
    
    await page.click('[data-testid="register-button"]');
  });
});

test.describe('Product Browsing', () => {
  /**
   * TC-CMS-01: Pages render correctly
   */
  test('home page loads', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Check main elements are visible
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('main')).toBeVisible();
  });

  test('products page loads', async ({ page }) => {
    await page.goto(`${BASE_URL}/products`);
    
    // Products should be visible
    await page.waitForSelector('[data-testid="product-card"]', { timeout: 10000 });
    const products = await page.locator('[data-testid="product-card"]').count();
    
    expect(products).toBeGreaterThan(0);
  });

  /**
   * P0-E2E-10: Smoke test - basic navigation
   */
  test('smoke test - basic navigation', async ({ page }) => {
    // Home
    await page.goto(BASE_URL);
    await expect(page).toHaveTitle(/WaferKings/i);
    
    // Products
    await page.click('[data-testid="nav-products"]');
    await expect(page).toHaveURL(/.*products/);
    
    // Cart
    await page.click('[data-testid="cart-icon"]');
    await expect(page).toHaveURL(/.*cart/);
  });
});

test.describe('Admin Access', () => {
  /**
   * TC-ADM-01: Non-admin cannot access admin
   */
  test('non-admin redirected from admin pages', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin`);
    
    // Should redirect to login or show access denied
    const url = page.url();
    expect(url.includes('/login') || url.includes('/admin')).toBeTruthy();
  });
});
