---
trigger: always_on
---

REACT/TYPESCRIPT STANDARDS:
- All API calls must go through the typed service layer in src/services/ — never call fetch() or axios directly in a component.
- Use the existing Redux slices in src/store/ (authSlice, cartSlice) for global state. Do not create new global state outside of Redux.
- Use components from src/components/ui/ (Button, Modal, Badge, Card, Select) before creating new ones.
- Admin pages live in src/features/admin/pages/, storefront pages in src/features/storefront/pages/. Do not mix admin and storefront concerns.
- All new pages must implement the SEO component from src/components/seo/SEO.tsx.