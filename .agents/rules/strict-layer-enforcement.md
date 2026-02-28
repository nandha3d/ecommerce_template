---
trigger: always_on
---

STRICT LAYER ENFORCEMENT:
- Controllers are traffic cops only: validate input (FormRequest), call one Service, return a Resource/DTO. Never put DB queries, business logic, or status decisions in Controllers.
- Services are the brain: all business logic, state machine transitions, and third-party integrations live here. Accept typed DTOs. Never access Request objects or return HTTP responses directly.
- Repositories handle all DB queries, pagination, and filtering. Never put business logic here.
- When adding a feature, always follow this sequence: Enum → Contract/Interface → Repository → Service → Controller → Route.