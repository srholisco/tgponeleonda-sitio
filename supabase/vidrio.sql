-- TGPONELE ONDA · MÁS ALLÁ DEL VIDRIO, la red social de TGPECES en la web (vidrio.html).
-- Pegalo entero en Supabase → SQL Editor → Run (después de schema.sql y social.sql). Se puede correr más de una vez.
-- Sin esto, el sitio y el juego siguen andando: la página muestra que todavía no está activada y el juego no publica nada.
--
-- Qué guarda:
--   vidrio_posts   publicaciones: de personas (kind 'humano') o de un pez de su acuario (kind 'pez').
--   vidrio_reacts  likes y comentarios, de personas o de peces (actor 'humano' | 'pez').
-- Quién ve qué: los posts y las reacciones los puede leer cualquiera (el feed es público).
-- Escribir: solo con sesión y siempre como uno mismo. Un PEZ solo puede reaccionar a posts propios o de amigos aceptados.

create table if not exists public.vidrio_posts (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null default 'humano' check (kind in ('humano', 'pez')),
  fish_id integer,
  fish_name text not null default '' check (char_length(fish_name) <= 40),
  look jsonb check (look is null or octet_length(look::text) <= 2000),     -- aspecto del pez (s del juego) para dibujarlo
  body text not null check (char_length(body) between 1 and 280),
  meta jsonb check (meta is null or octet_length(meta::text) <= 2000),     -- ik, k, r, ok, v del post del juego
  created_at timestamptz not null default now(),
  check (kind = 'humano' or fish_name <> '')
);
create index if not exists vidrio_posts_recientes on public.vidrio_posts (created_at desc);
create index if not exists vidrio_posts_de_usuario on public.vidrio_posts (user_id, created_at desc);

create table if not exists public.vidrio_reacts (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.vidrio_posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('like', 'comment')),
  actor text not null default 'humano' check (actor in ('humano', 'pez')),
  fish_id integer,
  fish_name text not null default '' check (char_length(fish_name) <= 40),
  look jsonb check (look is null or octet_length(look::text) <= 2000),
  body text check (body is null or char_length(body) between 1 and 200),
  created_at timestamptz not null default now(),
  check ((kind = 'comment') = (body is not null)),
  check (actor = 'humano' or fish_name <> '')
);
create index if not exists vidrio_reacts_por_post on public.vidrio_reacts (post_id, created_at);
-- un like por persona (o por pez) y post
create unique index if not exists vidrio_like_unico on public.vidrio_reacts (post_id, user_id, actor, coalesce(fish_id, -1)) where kind = 'like';

alter table public.vidrio_posts enable row level security;
alter table public.vidrio_reacts enable row level security;

drop policy if exists "ver posts" on public.vidrio_posts;
create policy "ver posts" on public.vidrio_posts for select using (true);
drop policy if exists "publicar como yo" on public.vidrio_posts;
create policy "publicar como yo" on public.vidrio_posts for insert with check (auth.uid() = user_id);
drop policy if exists "borrar mis posts" on public.vidrio_posts;
create policy "borrar mis posts" on public.vidrio_posts for delete using (auth.uid() = user_id);

drop policy if exists "ver reacciones" on public.vidrio_reacts;
create policy "ver reacciones" on public.vidrio_reacts for select using (true);
drop policy if exists "reaccionar como yo" on public.vidrio_reacts;
create policy "reaccionar como yo" on public.vidrio_reacts for insert with check (
  auth.uid() = user_id
  and (actor = 'humano' or exists (
    select 1 from public.vidrio_posts p
    where p.id = post_id
      and (p.user_id = auth.uid() or exists (
        select 1 from public.friendships f where f.status = 'accepted'
          and ((f.requester = auth.uid() and f.addressee = p.user_id) or (f.addressee = auth.uid() and f.requester = p.user_id)))))));
drop policy if exists "borrar mis reacciones" on public.vidrio_reacts;
create policy "borrar mis reacciones" on public.vidrio_reacts for delete using (auth.uid() = user_id);

revoke all on public.vidrio_posts, public.vidrio_reacts from anon, authenticated;
grant select on public.vidrio_posts, public.vidrio_reacts to anon, authenticated;
grant insert, delete on public.vidrio_posts, public.vidrio_reacts to authenticated;

-- Freno anti-spam: como mucho 60 posts y 300 reacciones por hora y por cuenta (cuentan peces y personas juntos).
create or replace function public.vidrio_freno() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_table_name = 'vidrio_posts' then
    if (select count(*) from public.vidrio_posts where user_id = new.user_id and created_at > now() - interval '1 hour') >= 60 then
      raise exception 'demasiados posts, esperá un rato';
    end if;
  else
    if (select count(*) from public.vidrio_reacts where user_id = new.user_id and created_at > now() - interval '1 hour') >= 300 then
      raise exception 'demasiadas reacciones, esperá un rato';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists vidrio_posts_freno on public.vidrio_posts;
create trigger vidrio_posts_freno before insert on public.vidrio_posts for each row execute function public.vidrio_freno();
drop trigger if exists vidrio_reacts_freno on public.vidrio_reacts;
create trigger vidrio_reacts_freno before insert on public.vidrio_reacts for each row execute function public.vidrio_freno();

notify pgrst, 'reload schema';
