create type public.drink_size as enum ('small', 'medium', 'large');

alter table public.orders
  add column size public.drink_size not null default 'medium';
