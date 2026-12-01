create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 2 and 80),
  role text not null check (role in ('client','seller')),
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 2 and 120),
  description text not null check (char_length(trim(description)) between 10 and 2000),
  category text not null check (category in ('technology','fashion','footwear','accessories','home','sports')),
  price numeric(12,2) not null check (price >= 0),
  image_url text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(client_id, seller_id, product_id),
  check (client_id <> seller_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  content text not null check (char_length(trim(content)) between 1 and 4000),
  created_at timestamptz not null default now()
);

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  profile_name text;
  profile_role text;
begin
  profile_name := left(trim(coalesce(
    nullif(new.raw_user_meta_data ->> 'name', ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Usuario'
  )), 80);

  if char_length(profile_name) < 2 then
    profile_name := 'Usuario';
  end if;

  profile_role := case
    when new.raw_user_meta_data ->> 'role' = 'seller' then 'seller'
    else 'client'
  end;

  insert into public.profiles (id, name, role)
  values (new.id, profile_name, profile_role)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.create_profile_for_new_user();

create or replace function public.prevent_profile_role_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.role <> old.role then
    raise exception 'Profile role cannot be changed';
  end if;
  return new;
end;
$$;

drop trigger if exists prevent_profile_role_change on public.profiles;
create trigger prevent_profile_role_change
  before update on public.profiles
  for each row execute function public.prevent_profile_role_change();

create index if not exists products_seller_idx on public.products(seller_id);
create index if not exists products_category_idx on public.products(category);
create index if not exists conversations_participants_idx on public.conversations(client_id, seller_id);
create index if not exists messages_conversation_idx on public.messages(conversation_id, created_at);

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

drop policy if exists "profiles_read" on public.profiles;
drop policy if exists "profiles_insert_self" on public.profiles;
drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_read" on public.profiles for select using (true);
create policy "profiles_update_self" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "products_read" on public.products;
drop policy if exists "products_create_owner" on public.products;
drop policy if exists "products_update_owner" on public.products;
drop policy if exists "products_delete_owner" on public.products;
create policy "products_read" on public.products for select using (true);
create policy "products_create_owner" on public.products for insert with check (
  auth.uid() = seller_id
  and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'seller')
);
create policy "products_update_owner" on public.products for update
using (auth.uid() = seller_id and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'seller'))
with check (auth.uid() = seller_id and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'seller'));
create policy "products_delete_owner" on public.products for delete using (auth.uid() = seller_id);

drop policy if exists "conversations_read_participant" on public.conversations;
drop policy if exists "conversations_create_participant" on public.conversations;
create policy "conversations_read_participant" on public.conversations for select
using (auth.uid() = client_id or auth.uid() = seller_id);
create policy "conversations_create_participant" on public.conversations for insert
with check (
  auth.uid() = client_id
  and exists (select 1 from public.profiles p where p.id = client_id and p.role = 'client')
  and exists (select 1 from public.profiles p where p.id = seller_id and p.role = 'seller')
  and exists (select 1 from public.products p where p.id = product_id and p.seller_id = seller_id)
);

drop policy if exists "messages_read_participant" on public.messages;
drop policy if exists "messages_insert_participant_sender" on public.messages;
create policy "messages_read_participant" on public.messages for select
using (exists (
  select 1 from public.conversations c
  where c.id = conversation_id and (c.client_id = auth.uid() or c.seller_id = auth.uid())
));
create policy "messages_insert_participant_sender" on public.messages for insert
with check (
  auth.uid() = sender_id
  and exists (
    select 1 from public.conversations c
    where c.id = conversation_id and (c.client_id = auth.uid() or c.seller_id = auth.uid())
  )
);

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end;
$$;
