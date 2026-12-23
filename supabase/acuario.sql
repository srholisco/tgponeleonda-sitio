-- TGPONELE ONDA · copia publica del acuario de TGPECES (la ven solo los amigos aceptados).
-- Pegalo entero en Supabase → SQL Editor → Run (despues de schema.sql y social.sql). Se puede correr mas de una vez.
-- Sin esto, TGPECES sigue andando: solo no muestra el acuario de los amigos.

create table if not exists public.public_aquariums (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  data jsonb not null check (octet_length(data::text) <= 500000),
  updated_at timestamptz not null default now()
);

alter table public.public_aquariums enable row level security;

-- Cada uno lee, escribe y borra lo suyo; un amigo aceptado puede LEER. Nadie mas.
drop policy if exists "ver mi acuario o el de un amigo" on public.public_aquariums;
create policy "ver mi acuario o el de un amigo" on public.public_aquariums for select
  using (auth.uid() = user_id or exists (
    select 1 from public.friendships f where f.status = 'accepted'
      and ((f.requester = auth.uid() and f.addressee = user_id) or (f.addressee = auth.uid() and f.requester = user_id))));
drop policy if exists "subir mi acuario" on public.public_aquariums;
create policy "subir mi acuario" on public.public_aquariums for insert with check (auth.uid() = user_id);
drop policy if exists "actualizar mi acuario" on public.public_aquariums;
create policy "actualizar mi acuario" on public.public_aquariums for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "borrar mi acuario" on public.public_aquariums;
create policy "borrar mi acuario" on public.public_aquariums for delete using (auth.uid() = user_id);

revoke all on public.public_aquariums from anon, authenticated;
grant select, insert, update, delete on public.public_aquariums to authenticated;


-- ---- Hijitos entre acuarios (TGPECES): un visitante deja un pez en el acuario de un amigo ----
-- Nadie escribe directo en datos ajenos: el visitante llama a send_aquarium_kid (valida la amistad) y el dueño
-- lo recibe al abrir el juego (y lo borra de la bandeja).
create table if not exists public.aquarium_kids (
  id bigint generated always as identity primary key,
  to_user uuid not null references public.profiles(id) on delete cascade,
  from_user uuid not null references public.profiles(id) on delete cascade,
  data jsonb not null check (octet_length(data::text) <= 20000),
  created_at timestamptz not null default now()
);
alter table public.aquarium_kids enable row level security;
drop policy if exists "ver mis hijitos" on public.aquarium_kids;
create policy "ver mis hijitos" on public.aquarium_kids for select using (auth.uid() = to_user);
drop policy if exists "borrar mis hijitos" on public.aquarium_kids;
create policy "borrar mis hijitos" on public.aquarium_kids for delete using (auth.uid() = to_user);
revoke all on public.aquarium_kids from anon, authenticated;
grant select, delete on public.aquarium_kids to authenticated;

create or replace function public.send_aquarium_kid(p_to uuid, p_data jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'sin sesion'; end if;
  if not exists (select 1 from public.friendships f where f.status = 'accepted'
      and ((f.requester = auth.uid() and f.addressee = p_to) or (f.addressee = auth.uid() and f.requester = p_to))) then
    raise exception 'no son amigos';
  end if;
  if (select count(*) from public.aquarium_kids where to_user = p_to and from_user = auth.uid() and not (data ? 'gift')) >= 3 then
    raise exception 'demasiados hijitos pendientes';
  end if;
  insert into public.aquarium_kids (to_user, from_user, data) values (p_to, auth.uid(), p_data);
end $$;
revoke all on function public.send_aquarium_kid(uuid, jsonb) from public, anon;
grant execute on function public.send_aquarium_kid(uuid, jsonb) to authenticated;

-- ---- Regalo de tgpesos de un visitante a un amigo, con mensaje opcional (la misma bandeja; el dueño lo recibe al abrir el juego) ----
drop function if exists public.send_aquarium_gift(uuid, integer);
create or replace function public.send_aquarium_gift(p_to uuid, p_amount integer, p_msg text default null) returns void
language plpgsql security definer set search_path = public as $$
declare v_msg text := left(btrim(regexp_replace(coalesce(p_msg, ''), '[[:cntrl:]]+', ' ', 'g')), 200);
begin
  if auth.uid() is null then raise exception 'sin sesion'; end if;
  if p_amount is null or p_amount < 1 or p_amount > 1000000 then raise exception 'cantidad invalida'; end if;
  if not exists (select 1 from public.friendships f where f.status = 'accepted'
      and ((f.requester = auth.uid() and f.addressee = p_to) or (f.addressee = auth.uid() and f.requester = p_to))) then
    raise exception 'no son amigos';
  end if;
  if (select count(*) from public.aquarium_kids where to_user = p_to and from_user = auth.uid() and (data ? 'gift')) >= 20 then
    raise exception 'demasiados regalos pendientes';
  end if;
  insert into public.aquarium_kids (to_user, from_user, data)
    values (p_to, auth.uid(), jsonb_build_object('gift', p_amount, 'de', (select username from public.profiles where id = auth.uid()))
      || case when v_msg <> '' then jsonb_build_object('msg', v_msg) else '{}'::jsonb end);
end $$;
revoke all on function public.send_aquarium_gift(uuid, integer, text) from public, anon;
grant execute on function public.send_aquarium_gift(uuid, integer, text) to authenticated;

-- ---- Partidas de un visitante contra peces del anfitrion: los peces del dueño las incorporan al abrir el juego ----
create or replace function public.send_aquarium_games(p_to uuid, p_data jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'sin sesion'; end if;
  if jsonb_typeof(p_data->'games') is distinct from 'array' or jsonb_array_length(p_data->'games') > 50 then
    raise exception 'datos invalidos';
  end if;
  if not exists (select 1 from public.friendships f where f.status = 'accepted'
      and ((f.requester = auth.uid() and f.addressee = p_to) or (f.addressee = auth.uid() and f.requester = p_to))) then
    raise exception 'no son amigos';
  end if;
  if (select count(*) from public.aquarium_kids where to_user = p_to and from_user = auth.uid() and (data ? 'games')) >= 10 then
    raise exception 'demasiados resultados pendientes';
  end if;
  insert into public.aquarium_kids (to_user, from_user, data)
    values (p_to, auth.uid(), jsonb_build_object('games', p_data->'games', 'de', (select username from public.profiles where id = auth.uid())));
end $$;
revoke all on function public.send_aquarium_games(uuid, jsonb) from public, anon;
grant execute on function public.send_aquarium_games(uuid, jsonb) to authenticated;

notify pgrst, 'reload schema';
