-- Remate 3.46.1 · Más espacio para el perfil de Remate Fit.
-- Por qué: el perfil guarda tus datos, tu rutina personalizada, tus ejercicios propios, tu menú y tu revisión del mes.
-- Con 8,000 bytes ya no cabía todo y la nube rechazaba el cambio. Esto lo sube a 32,000 (unas 4 veces más).
-- Se puede correr las veces que quieras. No borra ni cambia ningún dato.

alter table public.fit_profiles drop constraint if exists fit_profiles_data_check;
alter table public.fit_profiles add constraint fit_profiles_data_check
  check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 32000);

-- La app pregunta cuánto cabe (sin esto, sigue cuidando el límite de 8,000).
create or replace function public.fit_profile_max() returns integer
language sql immutable as $$ select 32000 $$;
grant execute on function public.fit_profile_max() to authenticated;
