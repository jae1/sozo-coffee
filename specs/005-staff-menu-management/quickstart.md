# Quickstart: Staff Menu Management

## Prerequisites

- Local environment variables for the existing Supabase project
- One customer, one barista, and one administrator account
- Database migrations and seed applied

## Automated checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

All commands must pass without new warnings or failures.

## Administrator add flow

1. Start the application and sign in as an administrator.
2. Open Admin and locate Menu management.
3. At a 390px viewport, add `Cappuccino` and mark it as using dairy milk.
4. Confirm a success message and that the item appears active at the end of the list.
5. Open Order as a member and confirm Cappuccino is selectable with fallback artwork.
6. Place a hot Cappuccino order and confirm it appears on the barista board.

## Drink size flow

1. Add Small, Medium, and Large drinks to one cart.
2. Confirm each cart row displays its own size.
3. Place the order and confirm size appears in member status/history and the barista board.
4. Submit an unsupported size directly and verify the order is rejected.
5. In Admin, rename Large to `Big`, start a new order, and confirm `Big` appears as the third choice.
6. Confirm orders placed before the rename retain their original size label.
7. Confirm a barista or customer cannot call the size-name update action.

## Barista add flow

1. Sign in as a barista and open the Board.
2. Add a uniquely named drink from Menu management.
3. Confirm the new item is visible after a refresh in both the barista and administrator menu lists.
4. Verify menu controls do not obscure or add steps to order-status advancement.

## Availability and history flow

1. Mark Cappuccino unavailable with one action.
2. Confirm it remains in staff management with an unavailable state.
3. Confirm it disappears from Order and the home menu preview after reload.
4. Confirm the previously placed Cappuccino order/history still displays its name.
5. Restore it and confirm it returns to member choices.
6. Attempt to deactivate every active item and verify the last action is rejected with a clear message.

## Authorization and validation flow

1. As a customer and while signed out, attempt each staff menu endpoint and verify no mutation succeeds.
2. As staff, attempt a blank name and a case-variant duplicate such as ` americano `; verify clear validation without a new row.
3. Open an old member order screen, deactivate its selected drink elsewhere, then submit; verify the stale order is rejected and another drink can be chosen.

## Mobile acceptance

At 390px width, verify the add form, active/inactive list, availability actions, feedback, ordering grid, size controls, and fallback artwork have no horizontal scrolling and all interactive targets remain comfortably tappable.
