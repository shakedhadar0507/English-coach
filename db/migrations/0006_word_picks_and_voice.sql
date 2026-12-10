-- Words the learner chose to learn from a topic. Daily practice takes these first.
create table if not exists public.user_word_picks (
  user_id uuid not null references public.auth_users(id) on delete cascade,
  vocabulary_id uuid not null references public.vocabulary(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, vocabulary_id)
);

alter table public.user_word_picks enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename = 'user_word_picks' and policyname = 'user_word_picks_own_select') then
    create policy user_word_picks_own_select on public.user_word_picks for select to app_user using (user_id = private.uid());
    create policy user_word_picks_own_insert on public.user_word_picks for insert to app_user with check (user_id = private.uid());
    create policy user_word_picks_own_delete on public.user_word_picks for delete to app_user using (user_id = private.uid());
  end if;
end $$;
grant select, insert, delete on public.user_word_picks to app_user;

-- Hebrew words with vowel marks (niqqud), so the device voice pronounces them correctly. Server-only cache.
create table if not exists private.he_speak_cache (
  term text primary key check (length(term) between 1 and 80),
  voweled text not null,
  created_at timestamptz not null default now()
);
