-- Questions, Bible passages and finds from history, one row each.
--
-- `data` holds the whole entry in the shape src/content/schema.ts describes, the
-- same fields as the YAML files in /content. `status` is copied out of it by
-- Postgres itself, so the rule below can never disagree with the entry.
create table public.content_entry (
  kind text not null check (kind in ('question', 'passage', 'evidence')),
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  data jsonb not null,
  status text not null generated always as (data ->> 'status') stored
    check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (kind, slug),
  constraint content_entry_slug_matches check (data ->> 'slug' is not distinct from slug)
);

-- Row-level security: anyone holding the site's public key can read published
-- entries and nothing else. There is no write policy, so that key can't add,
-- change or delete anything.
alter table public.content_entry enable row level security;

revoke all on public.content_entry from anon, authenticated;
grant select on public.content_entry to anon, authenticated;
-- The secret key, which only the owner holds, is how `npm run content:import` writes.
grant select, insert, update, delete on public.content_entry to service_role;

create policy "Anyone can read published entries"
  on public.content_entry for select
  to anon, authenticated
  using (status = 'published');
