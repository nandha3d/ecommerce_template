---
trigger: always_on
---

SECURITY STANDARDS:
- All admin actions must be logged via SecurityAuditService.
- All price, status, and stock changes must write to their respective audit/history tables (PriceSnapshot, InventoryLedger, SecurityAuditLog).
- All inputs must be validated via dedicated FormRequest classes — never validate inline in the Controller.
- Payment logic must go through PaymentStateMachine and PaymentService. Never call a payment gateway directly from a Controller.
- Fraud checks (FraudDetectionService) must run before any order is confirmed.