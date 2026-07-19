alter table public.menu_items
  add column if not exists allow_hot boolean not null default true,
  add column if not exists allow_iced boolean not null default true,
  add column if not exists default_temperature public.drink_temperature not null default 'hot',
  add column if not exists default_size public.drink_size not null default 'medium';

alter table public.menu_items
  add constraint menu_items_temperature_required
  check (allow_hot or allow_iced),
  add constraint menu_items_default_temperature_allowed
  check (
    (default_temperature = 'hot' and allow_hot)
    or (default_temperature = 'iced' and allow_iced)
  );

create table public.menu_item_sizes (
  menu_item_id text not null references public.menu_items(id) on delete cascade,
  size public.drink_size not null references public.drink_sizes(id),
  primary key (menu_item_id, size)
);

insert into public.menu_item_sizes (menu_item_id, size)
select menu.id, sizes.id
from public.menu_items menu
cross join public.drink_sizes sizes
on conflict do nothing;

alter table public.menu_item_sizes enable row level security;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'menu-artwork',
  'menu-artwork',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
