-- Wanderi family app.
-- OPEN ACCESS, by the family's choice: there is no sign-in, so anyone who has the
-- project address and publishable key can read everything here and add to it.
-- Nobody using that key can delete events, albums, photos or contacts.

create table events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 120),
  description text not null default '' check (length(description) <= 2000),
  location text not null default '' check (length(location) <= 200),
  host text not null default '' check (length(host) <= 120),
  starts_at timestamptz not null,
  yearly boolean not null default true,
  image_path text,
  created_at timestamptz not null default now()
);
create table albums (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 120),
  created_at timestamptz not null default now()
);
create table photos (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references albums on delete cascade,
  path text not null,
  width int not null,
  height int not null,
  created_at timestamptz not null default now()
);
create table tags (
  id uuid primary key default gen_random_uuid(),
  photo_id uuid not null references photos on delete cascade,
  name text not null check (length(name) between 1 and 80),
  x real not null check (x between 0 and 1),
  y real not null check (y between 0 and 1)
);
create table contacts (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 120),
  relation text not null default '',
  phone text not null default '',
  email text not null default '',
  town text not null default ''
);
create index on photos (album_id);
create index on tags (photo_id);

alter table events enable row level security;
alter table albums enable row level security;
alter table photos enable row level security;
alter table tags enable row level security;
alter table contacts enable row level security;

grant select, insert, update on events, contacts to anon;
grant select, insert on albums, photos to anon;
grant select, insert, delete on tags to anon;

create policy read on events for select to anon using (true);
create policy add on events for insert to anon with check (true);
create policy edit on events for update to anon using (true) with check (true);
create policy read on contacts for select to anon using (true);
create policy add on contacts for insert to anon with check (true);
create policy edit on contacts for update to anon using (true) with check (true);
create policy read on albums for select to anon using (true);
create policy add on albums for insert to anon with check (true);
create policy read on photos for select to anon using (true);
create policy add on photos for insert to anon with check (true);
create policy read on tags for select to anon using (true);
create policy add on tags for insert to anon with check (true);
create policy remove on tags for delete to anon using (true);

-- Pictures: anyone with a picture's address can view it; JPEG only, 8 MB each.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 8388608, array['image/jpeg']);
create policy "family adds pictures" on storage.objects for insert to anon with check (bucket_id = 'media');
