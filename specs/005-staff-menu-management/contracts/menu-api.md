# Staff Menu API Contract

All endpoints require an authenticated member session whose role is `barista` or `admin`. Responses use `Cache-Control: no-store`.

## `GET /api/staff/menu`

Returns active and inactive items in display order.

### Success `200`

```json
{
  "items": [
    {
      "id": "americano",
      "displayName": "Americano",
      "usesDairyMilk": false,
      "isActive": true,
      "sortOrder": 1,
      "imagePath": "/americano.png"
    }
  ]
}
```

## `POST /api/staff/menu`

Adds an active item at the end of the menu.

### Request

```json
{
  "displayName": "Cappuccino",
  "usesDairyMilk": true
}
```

### Success `201`

Returns the created menu item in the same shape as `GET`.

### Errors

- `400 invalid_request`: missing or invalid fields
- `409 duplicate_menu_name`: normalized name already exists
- `403 forbidden`: role is not authorized
- `500 menu_create_failed`: the menu could not be saved

## `PATCH /api/staff/menu`

Changes one item's availability.

### Request

```json
{
  "id": "cappuccino",
  "isActive": false
}
```

### Success `200`

Returns the updated menu item.

### Errors

- `400 invalid_request`: invalid ID or state
- `404 menu_not_found`: item does not exist
- `409 active_menu_required`: request would leave no active item
- `403 forbidden`: role is not authorized
- `500 menu_update_failed`: the change could not be saved

## Order validation compatibility

`POST /api/orders` accepts any syntactically valid bounded menu identifier. The order service still rejects missing or inactive items with `400 invalid_menu`.

## Admin size-name contract

`GET /api/admin/sizes` returns the three size slots in display order. `PATCH /api/admin/sizes` accepts a stable `id` (`small`, `medium`, or `large`) and a unique trimmed `displayName` of 1-20 characters. Both actions require an administrator session; other roles receive `403 forbidden`.
