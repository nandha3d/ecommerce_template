---
trigger: always_on
---

INVENTORY & CHECKOUT RULES:
- Stock must be reserved (InventoryReservation) at checkout initiation — never deducted directly.
- Reservations that expire must be released by the ReleaseExpiredReservations command — never manually deducted without a reservation record.
- Checkout state must be managed through CheckoutSessionManager. Do not store checkout state in the cart directly.
- Idempotency keys are mandatory on all order creation requests to prevent duplicates.
- Abandoned cart recovery flows must go through AbandonedCartService — never send recovery emails ad-hoc.