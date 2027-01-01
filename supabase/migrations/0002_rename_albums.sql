-- Anyone with the app can rename an album (open access); only the title can change.
grant update (title) on albums to anon;
create policy rename on albums for update to anon using (true) with check (true);
