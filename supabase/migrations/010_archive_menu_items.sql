alter table public.menu_items
  add column if not exists archived_at timestamptz;

create index if not exists menu_items_archived_at_idx
  on public.menu_items (archived_at);
