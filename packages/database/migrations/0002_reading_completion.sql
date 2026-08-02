drop trigger if exists readings_reject_update on readings;

create function allow_reading_completion()
returns trigger
language plpgsql
as $$
begin
  if old.status <> 'pending' then
    raise exception 'completed readings are immutable';
  end if;

  if new.id is distinct from old.id
    or new.user_id is distinct from old.user_id
    or new.chart_id is distinct from old.chart_id
    or new.reading_type is distinct from old.reading_type
    or new.daily_key is distinct from old.daily_key
    or new.chart_facts_hash is distinct from old.chart_facts_hash
    or new.engine_version is distinct from old.engine_version
    or new.created_at is distinct from old.created_at
  then
    raise exception 'reading identity and source facts are immutable';
  end if;

  if new.status not in ('completed', 'failed', 'redirected')
    or new.completed_at is null
  then
    raise exception 'reading completion must be terminal and timestamped';
  end if;

  return new;
end;
$$;

create trigger readings_allow_completion
before update on readings
for each row execute function allow_reading_completion();
