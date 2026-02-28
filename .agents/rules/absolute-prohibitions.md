---
trigger: always_on
---

ABSOLUTE PROHIBITIONS (CI-enforced):
- Never hardcode status strings like 'active', 'pending', 'paid', 'admin', 'USD'. Always use the existing Enums in app/Enums/.
- Never use magic numbers (e.g. 10, 100, 3600) in logic. Use config() values or named constants.
- Never call env() outside of /config files. Always use config() everywhere else.
- Never write DB:: queries directly in Controllers or Views.
Before writing any code involving a status, type, or fixed value — check app/Enums/ first and reuse existing Enums.