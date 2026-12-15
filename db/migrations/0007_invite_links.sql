-- One-time invite links: whoever opens /login?invite=<token> may create one account. Server-only.
create table if not exists private.invite_tokens (
  token text primary key check (length(token) between 16 and 80),
  uses_left int not null default 1 check (uses_left >= 0),
  expires_at timestamptz not null default now() + interval '30 days',
  created_at timestamptz not null default now()
);
