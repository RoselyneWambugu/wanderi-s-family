-- "Delete" in the app hides a row, so the owner can bring it back. Nothing is erased.
alter table events add column deleted_at timestamptz;
alter table photos add column deleted_at timestamptz;
alter table contacts add column deleted_at timestamptz;
grant update (deleted_at) on photos to anon;
create policy remove on photos for update to anon using (true) with check (true);
-- A deleted person's number can be used again.
drop index contacts_phone_key;
create unique index contacts_phone_key on contacts (right(regexp_replace(phone, '\D', '', 'g'), 9))
  where deleted_at is null and regexp_replace(phone, '\D', '', 'g') <> '';
