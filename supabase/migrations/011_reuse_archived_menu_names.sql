drop index if exists public.menu_items_display_name_unique;

create unique index menu_items_display_name_unique
  on public.menu_items (lower(trim(display_name)))
  where archived_at is null;
