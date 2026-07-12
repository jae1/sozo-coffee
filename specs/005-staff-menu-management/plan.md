# Implementation Plan: Staff Menu Management

**Branch**: `main` | **Date**: 2026-07-12 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/005-staff-menu-management/spec.md`

## Summary

Allow authenticated administrators and baristas to add drinks and change their availability from a shared, mobile-friendly menu-management surface. The implementation keeps `menu_items` as the authoritative source, removes the three-item assumptions from validation and UI types, adds staff-only menu endpoints, and renders member-facing menu previews from active database records. Historical orders continue to reference inactive items; no destructive deletion, pricing, inventory, or image-upload service is introduced.

## Technical Context

**Language/Version**: TypeScript 5.9, React 19, Next.js 16 App Router

**Primary Dependencies**: Existing Next.js, React, Supabase SSR/client, Zod, and Tailwind/CSS setup; no new runtime dependency

**Storage**: Existing Supabase PostgreSQL `menu_items` and `orders` tables, extended with optional artwork metadata and normalized-name uniqueness

**Testing**: Vitest unit tests, TypeScript typecheck, ESLint, production build, Playwright or local browser validation at 390px

**Target Platform**: Mobile-first authenticated web application with desktop support

**Project Type**: Single Next.js web application

**Performance Goals**: Staff menu loads and successful changes feel immediate at the project's small scale; ordering retains the under-30-second member goal

**Constraints**: Preserve existing auth and order behavior; staff-only writes; no new services or dependencies; no destructive menu deletion; active menu cannot become empty; 390px viewport without horizontal overflow

**Scale/Scope**: Roughly nine regular members, occasional guests, two staff roles, and a small menu expected to remain below dozens of drinks

## Constitution Check

*GATE: Passed before research and re-checked after design.*

- **Hospitality**: Pass. Staff can adapt the offered drinks without commercial pricing, payment, promotion, or inventory features.
- **Mobile speed**: Pass. Active choices still come from one concise grid and menu administration is designed for 390px touch use.
- **Barista calm**: Pass. Menu management is separated from the active order controls, and availability changes take one deliberate action.
- **Shared privacy**: Pass. Reads expose only menu data; mutations require an authenticated administrator or barista role.
- **Simplicity and reliability**: Pass. The design reuses existing roles, database access, validation, routes, and UI patterns without a new service or dependency.

**Post-design re-check**: Pass. The migration, contracts, fallback artwork, and inactive-state model keep the change small; complete staff-to-member synchronization scenarios are included in the quickstart.

## Project Structure

### Documentation (this feature)

```text
specs/005-staff-menu-management/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── menu-api.md
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── api/staff/menu/route.ts
│   ├── admin/page.tsx
│   ├── barista/page.tsx
│   └── globals.css
├── components/
│   ├── admin/admin-experience.tsx
│   ├── barista/barista-experience.tsx
│   ├── home/home-experience.tsx
│   ├── menu/menu-management.tsx
│   └── order/order-experience.tsx
├── lib/
│   ├── auth/require-role.ts
│   ├── menu/manage-menu.ts
│   ├── orders/get-board.ts
│   └── validation/schemas.ts
└── types/coffee.ts

supabase/migrations/007_staff_menu_management.sql
tests/unit/menu-validation.test.ts
```

**Structure Decision**: Keep the existing single application. A shared client component is embedded in both staff experiences, one staff-only route handles menu reads/writes, and a focused domain module owns database rules.

## Complexity Tracking

No constitution violations require justification.
