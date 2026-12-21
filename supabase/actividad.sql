-- Último juego de cada persona (se ve en la lista de amigos y en el perfil).
-- Pegarlo en Supabase → SQL Editor → Run. Se puede correr más de una vez.
-- Sin esto, el sitio sigue andando: la lista de amigos muestra "En línea" / "Desconectado" y a qué juega quien está conectado,
-- pero no el último juego de quien se desconectó.
alter table public.profiles add column if not exists last_game text not null default '' check (char_length(last_game) <= 40);
alter table public.profiles add column if not exists last_seen timestamptz;
grant update (last_game, last_seen) on public.profiles to authenticated;
