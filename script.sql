create extension if not exists pgcrypto;

create table if not exists public.assets (
  code text primary key,
  name text not null,
  cat text not null,
  sector text not null,
  prateleira text not null,
  loc text not null,
  status text not null,
  employee text not null default '',
  employee_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.movements (
  id uuid primary key default gen_random_uuid(),
  date text not null,
  code text,
  item text not null,
  type text not null,
  location text,
  employee text,
  obs text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  name text not null,
  matricula text not null,
  role text not null check (role in ('gerente', 'almoxarife', 'funcionario')),
  role_label text not null
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, name, matricula, role, role_label)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'matricula', ''),
    coalesce(new.raw_user_meta_data->>'role', 'funcionario'),
    coalesce(new.raw_user_meta_data->>'role_label', 'Funcionário')
  )
  on conflict (id) do update set
    username = excluded.username,
    name = excluded.name,
    matricula = excluded.matricula,
    role = excluded.role,
    role_label = excluded.role_label;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert or update on auth.users
for each row execute function public.handle_new_user();

alter table public.assets enable row level security;
alter table public.movements enable row level security;
alter table public.profiles enable row level security;

create policy if not exists "Authenticated users can read assets"
on public.assets for select to authenticated using (true);

create policy if not exists "Authenticated users can insert assets"
on public.assets for insert to authenticated
with check (exists (
  select 1 from public.profiles
  where id = auth.uid() and role in ('almoxarife', 'gerente')
));

create policy if not exists "Authenticated users can update asset state"
on public.assets for update to authenticated
using (true)
with check (true);

create policy if not exists "Authenticated users can read movements"
on public.movements for select to authenticated using (true);

create policy if not exists "Authenticated users can insert movements"
on public.movements for insert to authenticated with check (true);

create policy if not exists "Users can read their profile"
on public.profiles for select to authenticated using (id = auth.uid());