-- Only the database's own trigger needs this function; nobody should call it from outside.
-- The function comes with the Supabase project, so skip this where it does not exist.
do $$ begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end $$;
