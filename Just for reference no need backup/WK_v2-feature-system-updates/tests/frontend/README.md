# Frontend Tests

This directory contains frontend tests for the WaferKings e-commerce application.

## Test Structure

```
Frontend/
├── Unit/              # Unit tests for components, hooks, utilities
├── E2E/               # End-to-end tests (Playwright/Cypress)
└── README.md
```

## Setup

Install testing dependencies:

```bash
cd frontend
npm install --save-dev vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom @playwright/test
```

## Running Tests

### Unit Tests (Vitest)
```bash
npm run test          # Run all tests
npm run test:watch    # Watch mode
npm run test:coverage # With coverage
```

### E2E Tests (Playwright)
```bash
npx playwright test              # Run all E2E tests
npx playwright test --ui         # Interactive UI mode
npx playwright test --headed     # Run with browser visible
```

## Test Coverage Targets

Based on the test suite (ecommerce_test_suite_razorpay.md):

### P0 (Critical)
- [ ] Cart add/remove/update
- [ ] Checkout flow
- [ ] Payment integration
- [ ] Authentication

### P1 (High)
- [ ] Order history
- [ ] Address management
- [ ] Product listing/filtering
- [ ] Admin dashboard

### P2 (Medium)
- [ ] CMS pages
- [ ] Newsletter subscription
- [ ] Accessibility basics
