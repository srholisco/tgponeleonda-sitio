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

notify pgrst, 'reload schema';
