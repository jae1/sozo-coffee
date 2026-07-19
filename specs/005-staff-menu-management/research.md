# Research: Staff Menu Management

## Shared management surface

- **Decision**: Reuse one menu-management component in both the administrator and barista experiences.
- **Rationale**: Both roles have identical menu permissions, and one component prevents behavior and mobile styling from drifting.
- **Alternatives considered**: A separate `/menu` page adds navigation and route scope; duplicating controls in both pages creates avoidable maintenance.

## Authorization boundary

- **Decision**: Protect every menu read/write endpoint used by management with the existing barista-or-admin authorization helper.
- **Rationale**: UI hiding alone is not security. The existing member session already distinguishes customer, barista, and admin roles.
- **Alternatives considered**: Admin-only access contradicts the request; direct browser writes to the database would duplicate authorization policy and expose unnecessary capability.

## Menu identity and duplicate prevention

- **Decision**: Generate a URL-safe identifier from the display name and enforce case-insensitive trimmed-name uniqueness in storage, retrying with a short suffix only for identifier collisions between otherwise distinct names.
- **Rationale**: Staff should provide a human name rather than invent a technical ID. Storage-level uniqueness protects concurrent requests.
- **Alternatives considered**: User-entered IDs are error-prone; display name as the primary key makes later name edits difficult; application-only duplicate checks race.

## Availability instead of deletion

- **Decision**: Keep existing `is_active` behavior and expose only activate/deactivate actions; prevent deactivation of the last active item.
- **Rationale**: Orders already reference menu items. Availability preserves history and supports temporary gathering changes.
- **Alternatives considered**: Hard deletion risks foreign-key failures and lost meaning; archiving into a separate table adds no user value.

## Artwork

- **Decision**: Add an optional `image_path` field for bundled or future managed artwork, but use the existing Americano image as the fallback and omit uploads in this iteration.
- **Rationale**: New items must render immediately without adding storage setup, file validation, or upload security.
- **Alternatives considered**: Required uploads make adding a drink slower; arbitrary external URLs create privacy, reliability, and content-security concerns.

## Member-facing synchronization

- **Decision**: Keep the board query as the active-menu source, relax request validation to accept bounded menu IDs, and let order creation revalidate current availability.
- **Rationale**: Server-side availability validation handles stale screens while allowing future menu IDs. It preserves the existing authoritative order boundary.
- **Alternatives considered**: Expanding a hard-coded enum for each drink still requires deployments; trusting the client allows inactive or invented items.

## Home menu preview

- **Decision**: Fetch active menu items for the home preview instead of maintaining a separate three-drink array.
- **Rationale**: Staff expect a saved menu change to be reflected consistently. One source prevents contradictory menus.
- **Alternatives considered**: Leaving the marketing preview static violates the shared-current-menu requirement.
