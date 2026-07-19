create table public.drink_sizes (
  id public.drink_size primary key,
  display_name text not null,
  sort_order integer not null unique,
  constraint drink_sizes_display_name_length check (char_length(trim(display_name)) between 1 and 20)
);

create unique index drink_sizes_display_name_unique
  on public.drink_sizes (lower(trim(display_name)));

insert into public.drink_sizes (id, display_name, sort_order)
values
  ('small', 'Small', 1),
  ('medium', 'Medium', 2),
  ('large', 'Large', 3);

alter table public.drink_sizes enable row level security;

alter table public.orders
  add column size_name text;

update public.orders
set size_name = case size
  when 'small' then 'Small'
  when 'large' then 'Large'
  else 'Medium'
end
where size_name is null;

alter table public.orders
  alter column size_name set default 'Medium',
  alter column size_name set not null;
