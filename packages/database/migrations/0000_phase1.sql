create table users (
  id uuid primary key,
  email_normalized text not null unique,
  state text not null check (state in ('active', 'deletion_pending', 'deleted')),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table consents (
  id uuid primary key,
  user_id uuid not null references users(id) on delete cascade,
  kind text not null check (
    kind in (
      'age_18',
      'product_terms',
      'ai_processing',
      'product_email',
      'marketing',
      'ai_training'
    )
  ),
  version text not null,
  granted boolean not null,
  source text not null,
  occurred_at timestamptz not null default now()
);

create index consents_user_kind_occurred_idx
  on consents (user_id, kind, occurred_at desc);

create table birth_profiles (
  id uuid primary key,
  user_id uuid not null references users(id) on delete cascade,
  local_date date not null,
  local_time time,
  time_accuracy text not null check (time_accuracy in ('exact', 'approximate', 'unknown')),
  latitude numeric(9, 6) not null check (latitude between -90 and 90),
  longitude numeric(9, 6) not null check (longitude between -180 and 180),
  time_zone text not null,
  place_label_ciphertext bytea,
  current_focus text check (current_focus in ('relationships', 'career', 'self', 'reflection')),
  raw_place_deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (time_accuracy = 'unknown' and local_time is null)
    or (time_accuracy <> 'unknown' and local_time is not null)
  )
);

create index birth_profiles_user_created_idx
  on birth_profiles (user_id, created_at desc);

create table charts (
  id uuid primary key,
  birth_profile_id uuid not null references birth_profiles(id) on delete cascade,
  input_hash text not null,
  facts_hash text not null,
  engine_version text not null,
  zodiac text not null default 'tropical' check (zodiac = 'tropical'),
  house_system text not null default 'none' check (house_system in ('placidus', 'whole-sign', 'none')),
  time_confidence text not null default 'low' check (time_confidence in ('high', 'medium', 'low')),
  instant_utc timestamptz,
  facts_json jsonb not null,
  created_at timestamptz not null default now(),
  unique (birth_profile_id, input_hash, engine_version),
  unique (facts_hash)
);

create table readings (
  id uuid primary key,
  user_id uuid not null references users(id) on delete cascade,
  chart_id uuid not null references charts(id) on delete cascade,
  reading_type text not null check (reading_type in ('onboarding', 'daily', 'follow_up')),
  status text not null check (status in ('pending', 'completed', 'failed', 'redirected')),
  daily_key date,
  chart_facts_hash text not null,
  engine_version text not null,
  knowledge_version text not null,
  prompt_version text not null,
  model_route text not null,
  safety_result jsonb not null,
  content_json jsonb not null,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create unique index readings_one_daily_per_chart_idx
  on readings (chart_id, daily_key)
  where reading_type = 'daily' and daily_key is not null;

create table feedback (
  id uuid primary key,
  user_id uuid not null references users(id) on delete cascade,
  reading_id uuid not null references readings(id) on delete cascade,
  usefulness smallint check (usefulness between 1 and 5),
  reaction text check (reaction in ('helpful', 'not_helpful', 'too_generic', 'fact_error', 'unsafe')),
  comment_ciphertext bytea,
  created_at timestamptz not null default now(),
  check (usefulness is not null or reaction is not null or comment_ciphertext is not null)
);

create index feedback_reading_created_idx
  on feedback (reading_id, created_at desc);

create table reflections (
  id uuid primary key,
  user_id uuid not null references users(id) on delete cascade,
  reading_id uuid references readings(id) on delete set null,
  content_ciphertext bytea not null,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index reflections_user_created_idx
  on reflections (user_id, created_at desc);

create table sessions (
  id uuid primary key,
  user_id uuid references users(id) on delete cascade,
  kind text not null check (kind in ('magic_link', 'user_session', 'anonymous_trial')),
  token_hash text not null unique,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

create index sessions_user_expires_idx
  on sessions (user_id, expires_at desc);

create table audit_events (
  id uuid primary key,
  actor_user_id uuid references users(id) on delete set null,
  actor_kind text not null check (actor_kind in ('user', 'admin', 'system')),
  action text not null,
  target_type text not null,
  target_id text not null,
  reason text,
  metadata_json jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now()
);

create index audit_events_target_occurred_idx
  on audit_events (target_type, target_id, occurred_at desc);

create table billing_events (
  id uuid primary key,
  provider text not null default 'freemius' check (provider = 'freemius'),
  environment text not null check (environment in ('sandbox', 'live')),
  external_event_id text not null,
  event_type text not null,
  payload_hash text not null,
  signature_valid boolean not null,
  processing_state text not null check (processing_state in ('received', 'ignored', 'processed', 'failed')),
  occurred_at timestamptz not null,
  received_at timestamptz not null default now(),
  unique (provider, environment, external_event_id)
);

create table jobs (
  id uuid primary key,
  queue_name text not null,
  idempotency_key text not null unique,
  state text not null check (state in ('queued', 'running', 'completed', 'retry', 'dead_letter')),
  payload_json jsonb not null,
  attempts integer not null default 0 check (attempts >= 0),
  max_attempts integer not null default 3 check (max_attempts > 0),
  run_after timestamptz not null default now(),
  last_error_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index jobs_state_run_after_idx
  on jobs (state, run_after);

create function reject_immutable_update()
returns trigger
language plpgsql
as $$
begin
  raise exception '% rows are immutable', tg_table_name;
end;
$$;

create trigger charts_reject_update
before update on charts
for each row execute function reject_immutable_update();

create trigger readings_reject_update
before update on readings
for each row execute function reject_immutable_update();

create trigger audit_events_reject_update
before update on audit_events
for each row execute function reject_immutable_update();

create trigger billing_events_reject_update
before update on billing_events
for each row execute function reject_immutable_update();
