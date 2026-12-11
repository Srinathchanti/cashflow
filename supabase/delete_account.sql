-- CashFlow: self-service account deletion.
-- Run ONCE in Supabase Dashboard -> SQL Editor as project owner.
-- The app calls this via sb.rpc('delete_my_account'). It can only ever
-- delete the signed-in caller: auth.uid() is taken from their JWT, never
-- from a parameter. All user tables reference auth.users(id)
-- ON DELETE CASCADE, so deleting the auth user removes their records.

create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
