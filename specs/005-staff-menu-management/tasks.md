# Tasks: Staff Menu Management

**Input**: Design documents from `/specs/005-staff-menu-management/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/menu-api.md, quickstart.md

## Phase 1: Setup

**Purpose**: Align database and shared contracts for dynamic menu items.

- [x] T001 Add menu artwork and normalized-name constraints in `supabase/migrations/007_staff_menu_management.sql`
- [x] T002 [P] Replace hard-coded menu item identifiers with bounded dynamic identifiers in `src/types/coffee.ts`
- [x] T003 [P] Add create and availability menu request schemas and relax order menu validation in `src/lib/validation/schemas.ts`

---

## Phase 2: Foundational

**Purpose**: Build reusable authorization, persistence, and UI foundations required by every story.

**⚠️ CRITICAL**: No user story work begins until this phase is complete.

- [x] T004 Add a shared staff-menu authorization alias using existing role checks in `src/lib/auth/require-role.ts`
- [x] T005 Implement ordered staff menu reads, duplicate-safe creation, and last-active-item protection in `src/lib/menu/manage-menu.ts`
- [x] T006 Implement staff-only GET, POST, and PATCH menu contracts in `src/app/api/staff/menu/route.ts`
- [x] T007 Create a responsive shared menu-management component shell with feedback handling in `src/components/menu/menu-management.tsx`
- [x] T008 Add reusable menu-management responsive styles in `src/app/globals.css`

**Checkpoint**: Authorized staff can load the complete menu through the shared contract and the management UI can be embedded in both experiences.

---

## Phase 3: User Story 1 - Add a Drink to the Menu (Priority: P1) 🎯 MVP

**Goal**: Administrators and baristas can add a valid drink which becomes orderable immediately.

**Independent Test**: At 390px, add a unique drink as each staff role, select it as a member, place an order, and see it on the barista board.

- [x] T009 [P] [US1] Add unit coverage for dynamic menu ID, name, and dairy validation in `tests/unit/menu-validation.test.ts`
- [x] T010 [US1] Implement the add-drink form and active-list update behavior in `src/components/menu/menu-management.tsx`
- [x] T011 [P] [US1] Embed shared menu management in the administrator experience in `src/components/admin/admin-experience.tsx`
- [x] T012 [P] [US1] Embed shared menu management without disrupting queue actions in `src/components/barista/barista-experience.tsx`
- [x] T013 [US1] Render arbitrary menu identifiers and fallback artwork in `src/components/order/order-experience.tsx`
- [x] T014 [US1] Ensure board serialization returns dynamic artwork and menu data in `src/lib/orders/get-board.ts`
- [x] T015 [US1] Verify new dynamic menu IDs pass schema validation and are availability-checked at order creation in `src/lib/validation/schemas.ts` and `src/lib/orders/create-order.ts`

**Checkpoint**: User Story 1 is independently functional for both staff roles and member ordering.

---

## Phase 4: User Story 2 - Control Menu Availability (Priority: P2)

**Goal**: Staff can hide and restore drinks without affecting historical orders or allowing an empty menu.

**Independent Test**: Deactivate, restore, and attempt to deactivate the last active item; verify ordering choices and historical orders throughout.

- [x] T016 [P] [US2] Add service-level unit coverage for availability state rules in `tests/unit/menu-availability.test.ts`
- [x] T017 [US2] Add one-action availability controls and pending/error states in `src/components/menu/menu-management.tsx`
- [x] T018 [US2] Keep inactive items out of new orders while retaining them in staff responses in `src/lib/menu/manage-menu.ts` and `src/lib/orders/get-board.ts`
- [x] T019 [US2] Verify order history continues resolving inactive menu item names in `src/lib/orders/get-order-history.ts`

**Checkpoint**: User Stories 1 and 2 are independently testable and historical data is preserved.

---

## Phase 5: User Story 3 - Understand Menu Changes Across Staff Views (Priority: P3)

**Goal**: Both staff roles see consistent saved state and member-facing menu surfaces use the same active data.

**Independent Test**: Change the menu in one staff experience, refresh the other, and verify management, ordering, and home preview agree.

- [x] T020 [US3] Return deterministic no-store responses and actionable errors from `src/app/api/staff/menu/route.ts`
- [x] T021 [US3] Refresh staff menu state after successful mutations and failed concurrency attempts in `src/components/menu/menu-management.tsx`
- [x] T022 [US3] Replace the hard-coded home preview with active menu data in `src/app/page.tsx` and `src/components/home/home-experience.tsx`

**Checkpoint**: All menu surfaces agree after reload and both staff roles receive reliable feedback.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Complete repository-wide quality and end-to-end acceptance.

- [x] T023 [P] Update seed conflict behavior and default artwork metadata in `supabase/seed.sql`
- [x] T024 [P] Add staff menu management coverage to `tests/e2e/barista-queue.spec.ts` and a new `tests/e2e/admin-menu.spec.ts`
- [x] T025 Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`, fixing feature-related failures
- [ ] T026 Exercise every role, validation, synchronization, history, and 390px scenario in `specs/005-staff-menu-management/quickstart.md`
- [x] T027 Mark completed implementation tasks in `specs/005-staff-menu-management/tasks.md`

## Phase 7: Drink Sizes and Matcha Artwork

- [x] T028 Add and connect a project-local Matcha Latte menu image in `public/matcha-latte.png`
- [x] T029 Add backward-compatible Small, Medium, and Large order persistence in `supabase/migrations/008_order_sizes.sql`
- [x] T030 Add size types and request validation in `src/types/coffee.ts` and `src/lib/validation/schemas.ts`
- [x] T031 Persist and return size through order creation, board, and history services
- [x] T032 Add a mobile-friendly size selector and size-aware cart summary in `src/components/order/order-experience.tsx`
- [x] T033 Display size in member board, account history, and barista preparation views
- [x] T034 Add unit and end-to-end size coverage and re-run all validation
- [x] T035 Add administrator-editable size-name persistence and order label snapshots in `supabase/migrations/009_editable_size_names.sql`
- [x] T036 Add admin-only size-name services and API routes in `src/lib/menu/manage-sizes.ts` and `src/app/api/admin/sizes/route.ts`
- [x] T037 Add responsive Admin size-name controls in `src/components/admin/size-management.tsx`
- [x] T038 Add rename authorization, validation, history, and mobile browser coverage and re-run all validation

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Starts immediately.
- **Foundational (Phase 2)**: Depends on Phase 1 and blocks all stories.
- **US1 (Phase 3)**: Depends on Phase 2 and is the MVP.
- **US2 (Phase 4)**: Depends on the shared management UI and services from US1.
- **US3 (Phase 5)**: Depends on mutation flows from US1 and US2.
- **Polish (Phase 6)**: Depends on all desired stories.

### User Story Dependencies

```text
Setup -> Foundation -> US1 -> US2 -> US3 -> Polish
```

### Parallel Opportunities

- T002 and T003 can run after T001's shape is known.
- T009 can be written while T010 is implemented.
- T011 and T012 touch separate staff experiences.
- T016 can be written while T017 is implemented.
- T023 and T024 touch separate seed/test files.

## Implementation Strategy

1. Complete migrations, dynamic types, authorization, persistence, and route contracts.
2. Deliver the US1 MVP: shared add form in Admin and Board plus dynamic ordering.
3. Add safe availability controls and historical-order verification.
4. Synchronize the home preview and staff reload behavior.
5. Finish automated checks and phone-sized end-to-end validation.
