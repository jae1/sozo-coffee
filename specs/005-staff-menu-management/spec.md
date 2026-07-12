# Feature Specification: Staff Menu Management

**Feature Branch**: `main`

**Created**: 2026-07-12

**Status**: Draft

**Input**: User description: "Allow administrators and baristas to add menu items."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Add a Drink to the Menu (Priority: P1)

As an administrator or barista, I can add a drink with the information members need so that it becomes available for ordering without a code or deployment change.

**Why this priority**: Adding a new drink is the core requested capability and immediately reduces the work required to change the gathering menu.

**Independent Test**: Sign in as either an administrator or barista on a phone-sized screen, create a uniquely named drink, and verify that members can select and order it.

**Acceptance Scenarios**:

1. **Given** an authenticated administrator or barista is viewing menu management, **When** they enter a valid name, choose whether the drink uses dairy milk, and save it, **Then** the drink appears in the active menu and can be ordered.
2. **Given** a customer or unauthenticated visitor, **When** they attempt to access menu-management actions, **Then** the actions are unavailable and no menu data is changed.
3. **Given** incomplete or duplicate menu details, **When** staff attempts to save, **Then** the menu remains unchanged and a clear corrective message is shown.

---

### User Story 2 - Control Menu Availability (Priority: P2)

As an administrator or barista, I can temporarily hide or restore a drink so that the ordering menu matches what can be prepared today without losing prior order history.

**Why this priority**: Availability changes are safer than deletion and support normal gathering-to-gathering menu changes.

**Independent Test**: Deactivate an existing drink, verify it disappears from new-order choices, reactivate it, and verify prior orders remain readable throughout.

**Acceptance Scenarios**:

1. **Given** an active drink, **When** authorized staff marks it unavailable, **Then** it no longer appears as a choice for new orders.
2. **Given** an inactive drink, **When** authorized staff restores it, **Then** it returns to the ordering menu in its established position.
3. **Given** a drink has historical orders, **When** it is made unavailable, **Then** those orders continue to display the original drink name.

---

### User Story 3 - Understand Menu Changes Across Staff Views (Priority: P3)

As an administrator or barista, I can see the same current menu and receive immediate feedback after a change so that staff do not have to coordinate menu updates verbally.

**Why this priority**: A shared, trustworthy view prevents one staff member from offering a drink another staff member believes is unavailable.

**Independent Test**: Change the menu as one staff role and confirm that the other staff role sees the updated active and inactive items after refreshing.

**Acceptance Scenarios**:

1. **Given** a menu change was saved, **When** another authorized staff member opens menu management, **Then** they see the same current menu state.
2. **Given** saving fails, **When** the operation completes, **Then** the previous menu state remains visible and the staff member receives an error message.

### Edge Cases

- Names containing only whitespace are rejected.
- Names that differ only by capitalization or surrounding whitespace are treated as duplicates.
- A newly added drink receives a stable position after existing menu items.
- If the final active drink is being deactivated, staff are warned and the system prevents the menu from becoming empty.
- A member who already selected a drink that becomes inactive before submission receives an unavailable-menu message and can choose again.
- Missing drink artwork uses a consistent default image and does not block menu creation.
- Multiple staff members changing the same drink see the latest saved state after the operation completes.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST provide menu-management access to authenticated administrators and baristas.
- **FR-002**: The system MUST deny menu changes by customers and unauthenticated users.
- **FR-003**: Authorized staff MUST be able to add a drink with a display name and an indication of whether it uses dairy milk.
- **FR-004**: The system MUST assign each added drink a stable identifier and a position after existing menu items.
- **FR-005**: The system MUST reject blank names and names that duplicate an existing menu item after ignoring capitalization and surrounding whitespace.
- **FR-006**: Newly added drinks MUST become available for ordering immediately after a successful save.
- **FR-007**: Authorized staff MUST be able to mark drinks available or unavailable.
- **FR-008**: Unavailable drinks MUST be excluded from new member orders while remaining visible in staff menu management.
- **FR-009**: The system MUST preserve historical order names and associations when a drink is made unavailable.
- **FR-010**: The system MUST prevent staff from making every menu item unavailable.
- **FR-011**: Staff MUST receive clear success, validation, authorization, and failure feedback for each attempted menu change.
- **FR-012**: The member ordering experience and public menu preview MUST derive active choices from the same current menu.
- **FR-013**: Drinks without custom artwork MUST use a consistent fallback image.
- **FR-014**: Menu management MUST be usable without horizontal scrolling at a 390-pixel viewport width, with touch targets suitable for phone use.
- **FR-015**: Menu management MUST NOT introduce pricing, payments, inventory, recipes, size options, or destructive deletion.

### Key Entities

- **Menu Item**: A drink staff may offer, including its stable identity, display name, dairy-milk behavior, availability, display position, and optional artwork reference.
- **Staff Member**: An authenticated administrator or barista authorized to manage the menu.
- **Order**: A member or guest drink request that retains its relationship to the selected menu item even if that item later becomes unavailable.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: An administrator or barista can add a valid drink from a phone-sized screen in under 45 seconds.
- **SC-002**: A successfully added active drink is selectable in the member ordering experience on the next menu load.
- **SC-003**: An authorized staff member can change a drink's availability with no more than one deliberate action after locating it.
- **SC-004**: All historical orders remain readable after any sequence of menu availability changes.
- **SC-005**: In acceptance testing, customers and signed-out users are unable to complete any menu-changing action in 100% of attempts.
- **SC-006**: The add, validation-error, availability-change, and member-order journeys complete without horizontal overflow on a 390-pixel viewport.

## Assumptions

- Existing administrator and barista roles remain the authority source; no new role is introduced.
- Menu changes are infrequent and intended for a small home-church gathering, so bulk editing and audit history are unnecessary.
- New drinks are active by default after successful creation.
- Custom image upload is not required for the first version; a shared fallback image is sufficient.
- Removing a drink means marking it unavailable rather than deleting it.
- Existing hot and iced choices apply to every newly added drink.
