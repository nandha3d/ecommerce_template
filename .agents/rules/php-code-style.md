---
trigger: always_on
---

PHP STANDARDS:
- All PHP files must begin with declare(strict_types=1);
- All method arguments and return types must be explicitly typed — no untyped methods.
- Use custom domain exceptions (not generic \Exception) for all error handling.
- All monetary values are stored and calculated as integers (cents/paise) — never as floats. Use the integer monetary fields established in the 2026_02_09 migration.