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

create policy "Authenticated users can read assets"
on public.assets for select to authenticated using (true);

create policy "Almoxarifes and managers can insert assets"
on public.assets for insert to authenticated
with check (exists (
  select 1 from public.profiles
  where id = auth.uid() and role in ('almoxarife', 'gerente')
));

create policy "Authenticated users can update asset state"
on public.assets for update to authenticated
using (true)
with check (true);

create policy "Authenticated users can read movements"
on public.movements for select to authenticated using (true);

create policy "Authenticated users can insert movements"
on public.movements for insert to authenticated with check (true);

create policy "Users can read their profile"
on public.profiles for select to authenticated using (id = auth.uid());

insert into public.assets (code, name, cat, sector, prateleira, loc, status, employee, employee_name)
values
  ('PAT-2201', 'Bomba Hidráulica #2201', 'Hidráulica', 'Galpão A', 'Prateleira 4B', 'Galpão A - Prateleira 4B', 'Disponível', '', ''),
  ('PAT-0300', 'Filtro de Óleo X300', 'Filtros', 'Galpão A', 'Prateleira 4B', 'Galpão A - Prateleira 4B', 'Disponível', '', ''),
  ('PAT-0015', 'Válvula Esférica #15', 'Conexões', 'Galpão A', 'Prateleira 3B', 'Galpão A - Prateleira 3B', 'Disponível', '', ''),
  ('PAT-3321', 'Torquímetro 1/2"', 'Ferramentas', 'Oficina Central', 'Armário 01', 'Oficina Central > Armário 01', 'Em Uso', '8820', 'Carlos Eduardo'),
  ('PAT-0084', 'Bomba Hidráulica de Teste', 'Hidráulica', 'Galpão B', 'Prateleira 02', 'Galpão B - Prateleira 02', 'Em Manutenção', '', 'Manutenção Mecânica'),
  ('PAT-1049', 'Esmerilhadeira Angular 7"', 'Ferramentas', 'Oficina Central', 'Armário 03', 'Oficina Central > Armário 03', 'Disponível', '', '')
on conflict (code) do nothing;

insert into public.movements (date, code, item, type, location, employee, obs)
values
  ('27/10/2026 - 15:42', 'PAT-3321', 'Torquímetro 1/2"', 'Retirada', 'Oficina Central > Armário 01', 'Carlos Eduardo', ''),
  ('27/10/2026 - 14:10', 'PAT-0084', 'Bomba Hidráulica de Teste', 'Enviado p/ Manutenção', 'Galpão B - Prateleira 02', 'Manutenção Mecânica', 'Revisão preventiva'),
  ('27/10/2026 - 11:30', 'PAT-1049', 'Esmerilhadeira Angular 7"', 'Devolução', 'Oficina Central > Armário 03', 'Marcos Vinícius', 'Entregue em perfeito estado');
