-- Daily practice redesign: topics the learner picks, and one practice record per local day.
alter table public.user_preferences add column if not exists topics text[] not null default '{}';

create table if not exists public.daily_practice (
  user_id uuid not null references public.auth_users(id) on delete cascade,
  day date not null,
  words uuid[] not null,
  stages text[] not null default '{}',          -- completed stages: choice, listen, write, speak
  mistakes uuid[] not null default '{}',        -- words answered wrong at least once today
  bonus_readings text[] not null default '{}',  -- reading slugs completed today (never affects the streak)
  completed_at timestamptz,                     -- set when all four stages are done; drives the streak
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);
create index if not exists daily_practice_completed on public.daily_practice (user_id, day) where completed_at is not null;

alter table public.daily_practice enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename = 'daily_practice' and policyname = 'daily_practice_own_select') then
    create policy daily_practice_own_select on public.daily_practice for select to app_user using (user_id = private.uid());
    create policy daily_practice_own_insert on public.daily_practice for insert to app_user with check (user_id = private.uid());
    create policy daily_practice_own_update on public.daily_practice for update to app_user using (user_id = private.uid()) with check (user_id = private.uid());
    create policy daily_practice_own_delete on public.daily_practice for delete to app_user using (user_id = private.uid());
  end if;
end $$;
grant select, insert, update, delete on public.daily_practice to app_user;
