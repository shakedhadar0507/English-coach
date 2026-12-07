-- New exercise types: word teaching cards, matching pairs, read-aloud (speech recognition).
alter type public.exercise_type add value if not exists 'word_card';
alter type public.exercise_type add value if not exists 'match_pairs';
alter type public.exercise_type add value if not exists 'repeat_aloud';

-- Server-side settings generated once (e.g. VAPID keys for web push). Never readable by app_user.
create table if not exists private.app_settings (
  key text primary key,
  value text not null,
  created_at timestamptz not null default now()
);

-- Cache for tap-to-translate lookups of single English words / short phrases.
create table if not exists private.word_lookup_cache (
  term text primary key check (length(term) between 1 and 80),
  translation_he text,
  source text not null,
  created_at timestamptz not null default now()
);

-- Reminders are an end-of-day nudge: default 20:00 local time.
alter table public.user_preferences alter column reminder_time set default '20:00';
update public.user_preferences set reminder_time = '20:00' where reminder_time = '08:00' and not reminder_enabled;
