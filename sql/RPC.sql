-- 2. RPC function banao
create or replace function get_events_aggregated(
  p_repo_id bigint default null,
  p_cutoff timestamptz default null
)
returns table (
  event_type text,
  day date,
  repo_id bigint,
  cnt bigint
)
language sql
stable
as $$
  select
    type as event_type,
    date_trunc('day', created_at)::date as day,
    events.repo_id,
    count(*)::bigint as cnt
  from events
  where (p_repo_id is null or events.repo_id = p_repo_id)
    and (p_cutoff is null or created_at >= p_cutoff)
  group by 1, 2, 3
$$;