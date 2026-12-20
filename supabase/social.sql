-- TGPONELE ONDA · perfiles personalizables, amigos y mensajes.
-- Pegalo entero en Supabase → SQL Editor → Run (después de schema.sql). Se puede correr más de una vez.

-- ---------- perfil ----------
alter table public.profiles add column if not exists bio text not null default '' check (char_length(bio) <= 300);
alter table public.profiles add column if not exists color text not null default '#6c5ce7' check (color ~ '^#[0-9a-fA-F]{6}$');
alter table public.profiles add column if not exists fav_game text not null default '' check (char_length(fav_game) <= 40);

-- ---------- amistades ----------
create table if not exists public.friendships (
  requester uuid not null references public.profiles(id) on delete cascade,
  addressee uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  primary key (requester, addressee),
  check (requester <> addressee)
);
-- Una sola relación por par de personas, sin importar quién la pidió.
create unique index if not exists friendships_pair on public.friendships (least(requester, addressee), greatest(requester, addressee));

-- ---------- mensajes ----------
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  sender uuid not null references public.profiles(id) on delete cascade,
  recipient uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(btrim(body)) > 0 and char_length(body) <= 1000),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists messages_to on public.messages (recipient, read_at);
create index if not exists messages_from on public.messages (sender, id desc);

alter table public.friendships enable row level security;
alter table public.messages    enable row level security;

drop policy if exists "ver mis amistades" on public.friendships;
create policy "ver mis amistades" on public.friendships for select
  using (auth.uid() in (requester, addressee));
drop policy if exists "pedir amistad" on public.friendships;
create policy "pedir amistad" on public.friendships for insert
  with check (auth.uid() = requester and status = 'pending');
drop policy if exists "aceptar amistad" on public.friendships;
create policy "aceptar amistad" on public.friendships for update
  using (auth.uid() = addressee) with check (auth.uid() = addressee and status = 'accepted');
drop policy if exists "quitar amistad" on public.friendships;
create policy "quitar amistad" on public.friendships for delete
  using (auth.uid() in (requester, addressee));

drop policy if exists "ver mis mensajes" on public.messages;
create policy "ver mis mensajes" on public.messages for select
  using (auth.uid() in (sender, recipient));
-- Solo se puede escribir a amigos.
drop policy if exists "escribir a amigos" on public.messages;
create policy "escribir a amigos" on public.messages for insert
  with check (auth.uid() = sender and exists (
    select 1 from public.friendships f where f.status = 'accepted'
      and ((f.requester = sender and f.addressee = recipient) or (f.requester = recipient and f.addressee = sender))));
drop policy if exists "marcar leído" on public.messages;
create policy "marcar leído" on public.messages for update
  using (auth.uid() = recipient) with check (auth.uid() = recipient);

-- ---------- permisos de la API ----------
-- Primero se quita todo, para que valgan los permisos por columna.
revoke all on public.friendships, public.messages from anon, authenticated;
revoke insert, update, delete on public.profiles from anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant update (avatar, bio, color, fav_game) on public.profiles to authenticated;
grant select, delete on public.friendships to authenticated;
grant insert (requester, addressee) on public.friendships to authenticated;
grant update (status) on public.friendships to authenticated;
grant select on public.messages to authenticated;
grant insert (sender, recipient, body) on public.messages to authenticated;
grant update (read_at) on public.messages to authenticated;

-- Para que la API vea las columnas nuevas enseguida.
notify pgrst, 'reload schema';
