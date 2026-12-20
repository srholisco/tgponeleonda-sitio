-- TGPONELE ONDA · esquema de cuentas. Pegalo entero en Supabase → SQL Editor → Run.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[A-Za-z0-9_ñÑ]{3,20}$'),
  avatar text not null default '🎮' check (char_length(avatar) <= 8),
  created_at timestamptz not null default now()
);

create table if not exists public.scores (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  game text not null check (char_length(game) <= 40),
  mode text not null default '' check (char_length(mode) <= 20),
  score integer not null check (score >= 0 and score < 100000000),
  extra jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists scores_rank on public.scores (game, mode, score desc);

create table if not exists public.saves (
  user_id uuid not null references public.profiles(id) on delete cascade,
  game text not null check (char_length(game) <= 40),
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, game)
);

-- Perfil automático al registrarse (el nombre viene en los metadatos del signUp).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, avatar)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'username', 'user' || substr(new.id::text, 1, 8)),
          coalesce(new.raw_user_meta_data->>'avatar', '🎮'));
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.scores   enable row level security;
alter table public.saves    enable row level security;

-- Perfiles y puntajes: lectura pública; cada uno escribe solo lo suyo.
create policy "perfiles públicos"   on public.profiles for select using (true);
create policy "editar mi perfil"    on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "puntajes públicos"   on public.scores   for select using (true);
create policy "subir mi puntaje"    on public.scores   for insert with check (auth.uid() = user_id);
create policy "borrar mi puntaje"   on public.scores   for delete using (auth.uid() = user_id);
-- Partidas guardadas: privadas.
create policy "mis partidas"        on public.saves    for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Permisos de la API (por si "Grant API access to new tables automatically" está desmarcado).
-- La seguridad real la ponen las políticas RLS de arriba.
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.scores to anon, authenticated;
grant update (avatar) on public.profiles to authenticated;
grant insert, delete on public.scores to authenticated;
grant usage, select on sequence public.scores_id_seq to authenticated;
grant select, insert, update, delete on public.saves to authenticated;
