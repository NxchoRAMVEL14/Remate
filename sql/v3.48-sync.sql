-- Remate 3.48 · Carga más rápida: cada tabla guarda la fecha de su último cambio (updated_at).
-- Con eso la app pide solo lo que cambió desde la última vez, en lugar de descargar todo cada vez.
-- No borra ni cambia datos. Se puede correr las veces que quieras.

create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

do $$
declare
  t text;
  tablas text[] := array['groups','players','sessions','attendance','ratings','level_exams','challenge_claims','player_notes',
    'custom_exercises','matches','match_logs','match_stats','coach_profile','jump_tests','jump_sessions','coach_logs',
    'coach_assessments','decision_attempts','home_logs','app_ideas','staff','match_rsvps','player_tests','notices',
    'tournaments','tournament_rsvps','calendar_feeds','gym_logs','session_checkins','session_rpe','tech_videos',
    'fit_profiles','fit_logs','injuries','player_surveys'];
begin
  foreach t in array tablas loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('alter table public.%I add column if not exists updated_at timestamptz default now()', t);
    execute format('drop trigger if exists zz_touch_updated_at on public.%I', t);
    execute format('create trigger zz_touch_updated_at before update on public.%I for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- La app pregunta si ya existe (para usar la carga rápida).
create or replace function public.remate_sync_version() returns integer
language sql immutable as $$ select 348 $$;
grant execute on function public.remate_sync_version() to authenticated, anon;
