-- Reading Trail sync: one progress document per family, reachable only through two functions that require the
-- family's long random sync code. Run once in the Supabase SQL editor (Project → SQL Editor → New query → Run).
create table if not exists public.reading_trail (
  code text primary key,
  doc jsonb not null,
  updated_at bigint not null
);
alter table public.reading_trail enable row level security;   -- no policies: the table can't be read or listed directly
revoke all on public.reading_trail from anon, authenticated;

create or replace function public.rt_get(p_code text) returns jsonb
language sql security definer set search_path = public as $$
  select jsonb_build_object('doc', doc, 'updated_at', updated_at) from reading_trail where code = p_code
$$;

-- Newer wins: an older copy (smaller updatedAt) never replaces a newer one.
create or replace function public.rt_put(p_code text, p_doc jsonb, p_updated bigint) returns bigint
language plpgsql security definer set search_path = public as $$
declare cur bigint;
begin
  if length(replace(p_code, '-', '')) < 16 then raise exception 'sync code too short'; end if;
  if pg_column_size(p_doc) > 1048576 then raise exception 'progress document too large'; end if;
  select updated_at into cur from reading_trail where code = p_code for update;
  if cur is null then
    insert into reading_trail(code, doc, updated_at) values (p_code, p_doc, p_updated);
    return p_updated;
  elsif p_updated > cur then
    update reading_trail set doc = p_doc, updated_at = p_updated where code = p_code;
    return p_updated;
  end if;
  return cur;
end $$;

revoke all on function public.rt_get(text), public.rt_put(text, jsonb, bigint) from public;
grant execute on function public.rt_get(text), public.rt_put(text, jsonb, bigint) to anon;
