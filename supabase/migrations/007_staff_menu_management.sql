alter table public.menu_items
  add column if not exists image_path text;

alter table public.menu_items
  add constraint menu_items_id_format
  check (id ~ '^[a-z0-9][a-z0-9-]{0,63}$');

alter table public.menu_items
  add constraint menu_items_display_name_length
  check (char_length(trim(display_name)) between 1 and 40);

create unique index menu_items_display_name_unique
  on public.menu_items (lower(trim(display_name)));

update public.menu_items
set image_path = '/' || id || '.png'
where id in ('americano', 'latte', 'mocha') and image_path is null;
