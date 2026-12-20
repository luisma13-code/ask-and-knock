-- Drafts, and the only way to publish them.
--
-- One block, because Vercel's query editor runs a single command at a time. It
-- also means that if any part fails, nothing is changed.
do $migration$
begin
  -- Who owns the site. The "private" schema isn't reachable through the web API.
  create schema if not exists private;
  create table private.site_owner (
    user_id uuid primary key references auth.users (id) on delete cascade
  );

  -- True when the signed-in account is the owner's. Every rule below asks this.
  create function public.is_site_owner() returns boolean
    language sql stable security definer set search_path = ''
    as $fn$
      select exists (select 1 from private.site_owner where user_id = (select auth.uid()))
    $fn$;
  revoke all on function public.is_site_owner() from public, anon;
  grant execute on function public.is_site_owner() to authenticated;

  -- Drafts live apart from published entries, so an edit to a live answer can
  -- wait here while visitors keep seeing the current one.
  create table public.content_draft (
    kind text not null check (kind in ('question', 'passage', 'evidence')),
    slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    data jsonb not null check (length(data::text) < 200000),
    -- What to change, when the owner sent it back. Null while it waits for review.
    note text check (length(note) between 1 and 2000),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    primary key (kind, slug),
    constraint content_draft_slug_matches check (data ->> 'slug' is not distinct from slug)
  );

  create function private.touch_draft() returns trigger
    language plpgsql set search_path = ''
    as $fn$
    begin
      new.updated_at := clock_timestamp();
      return new;
    end
    $fn$;
  create trigger touch_draft before update on public.content_draft
    for each row execute function private.touch_draft();

  alter table public.content_draft enable row level security;
  revoke all on public.content_draft from anon, authenticated;
  grant select on public.content_draft to authenticated;
  grant update (data, note) on public.content_draft to authenticated;
  grant select, insert, update, delete on public.content_draft to service_role;

  create policy "The owner reads drafts" on public.content_draft
    for select to authenticated using ((select public.is_site_owner()));
  create policy "The owner edits drafts" on public.content_draft
    for update to authenticated
    using ((select public.is_site_owner())) with check ((select public.is_site_owner()));

  -- Publishes drafts together: all of them or none. `drafts` is a list of
  -- {kind, slug, updated_at}. updated_at must be what the owner saw, so a draft
  -- that changed after they read it is refused.
  create function public.publish_drafts(drafts jsonb) returns integer
    language plpgsql security definer set search_path = ''
    as $fn$
    declare
      wanted integer := jsonb_array_length(drafts);
      published integer;
      today text := to_char(now() at time zone 'utc', 'YYYY-MM-DD');
    begin
      if not public.is_site_owner() then
        raise exception 'Only the owner can publish.' using errcode = '42501';
      end if;
      if wanted = 0 then
        raise exception 'Choose at least one draft.';
      end if;

      with taken as (
        delete from public.content_draft d
        using jsonb_to_recordset(drafts) as w (kind text, slug text, updated_at timestamptz)
        where d.kind = w.kind and d.slug = w.slug and d.updated_at = w.updated_at
        returning d.kind, d.slug, d.data
      )
      insert into public.content_entry as e (kind, slug, data)
      select kind, slug,
        data || jsonb_build_object('status', 'published', 'created_at', today, 'updated_at', today)
      from taken
      on conflict (kind, slug) do update set
        -- An existing answer keeps the day it was first written.
        data = excluded.data || jsonb_build_object('created_at', e.data -> 'created_at'),
        updated_at = now();

      get diagnostics published = row_count;
      if published <> wanted then
        raise exception 'A draft changed or is gone. Reload the page and read it again.'
          using errcode = 'P0001';
      end if;
      return published;
    end
    $fn$;
  revoke all on function public.publish_drafts(jsonb) from public, anon;
  grant execute on function public.publish_drafts(jsonb) to authenticated;
end
$migration$;
