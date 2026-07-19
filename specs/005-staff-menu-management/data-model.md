# Data Model: Staff Menu Management

## Menu Item

Represents a drink staff may offer.

| Field | Type | Rules |
|------|------|-------|
| `id` | Text | Primary key; generated URL-safe identifier; 1-64 characters |
| `display_name` | Text | Trimmed; 1-40 characters; unique case-insensitively |
| `uses_dairy_milk` | Boolean | Required |
| `is_active` | Boolean | Required; new items default active |
| `sort_order` | Integer | Required; new items append after the current maximum |
| `image_path` | Text or null | Optional trusted application-relative artwork path |

### Validation

- Blank display names are rejected.
- Names are compared after trimming and case folding.
- Staff cannot deactivate the last active menu item.
- Arbitrary remote artwork URLs are not accepted.
- Existing menu rows retain their identifiers and order.

### State transitions

```text
new -> active
active -> inactive (only when another active item remains)
inactive -> active
```

There is no deleted state. An inactive item remains related to historical orders.

## Staff Member

Uses the existing member account and role model.

| Attribute | Rule |
|-----------|------|
| Role | Must be `admin` or `barista` for menu management |
| Session | Must be authenticated and current |

Customers and unauthenticated visitors have no menu-write capability.

## Order relationship

Each order continues to reference exactly one `menu_items.id`. Creating an order requires the referenced item to be active at submission time. Later deactivation does not alter or hide the historical order.

| Order field | Type | Rules |
|-------------|------|-------|
| `size` | Small, Medium, or Large | Required; defaults to Medium for backward compatibility |
| `size_name` | Text | Snapshot of the size label at order time |

The chosen size is stored per order and does not depend on later menu changes.

## Drink Size

Represents one of three stable size slots.

| Field | Rules |
|-------|-------|
| `id` | Stable Small, Medium, or Large identity; not editable |
| `display_name` | Administrator-editable, trimmed, 1-20 characters, unique case-insensitively |
| `sort_order` | Stable order from smallest to largest |
