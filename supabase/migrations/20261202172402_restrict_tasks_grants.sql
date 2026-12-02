revoke all on table public.tasks from anon, authenticated, public;
grant select, insert, update, delete on table public.tasks to authenticated;
