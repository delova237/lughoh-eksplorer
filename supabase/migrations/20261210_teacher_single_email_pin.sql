-- V31: secure, single-account teacher authentication for Al-Lughah Explorer.
-- Run this migration in the Supabase SQL Editor after the base schema / V20 migration.

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- Only this exact address can have effective teacher privileges.
create or replace function public.current_app_role()
returns text
language sql
stable
security definer
set search_path = public, auth
as $$
  select case
    when p.role = 'admin' then 'admin'
    when p.role = 'teacher'
      and lower(coalesce(u.email, '')) = 'adminguru.lughoheksplorer@gmail.com' then 'teacher'
    when p.role = 'teacher' then 'student'
    else p.role
  end
  from public.profiles p
  left join auth.users u on u.id = p.id
  where p.id = auth.uid();
$$;

create table if not exists public.teacher_access_settings (
  id smallint primary key check (id = 1),
  pin_hash text not null,
  updated_at timestamptz not null default now()
);
alter table public.teacher_access_settings enable row level security;
revoke all on table public.teacher_access_settings from public, anon, authenticated;

create table if not exists public.teacher_pin_attempts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  failed_attempts integer not null default 0,
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.teacher_pin_attempts enable row level security;
revoke all on table public.teacher_pin_attempts from public, anon, authenticated;

create or replace function public.verify_teacher_pin(p_pin text)
returns boolean
language plpgsql
security definer
set search_path = public, auth, extensions
as $$
declare
  v_email text;
  v_role text;
  v_hash text;
  v_attempts integer := 0;
  v_locked_until timestamptz;
begin
  if auth.uid() is null or p_pin is null or p_pin !~ '^[0-9]{4,12}$' then
    return false;
  end if;

  select lower(coalesce(u.email, '')), p.role
    into v_email, v_role
  from auth.users u
  join public.profiles p on p.id = u.id
  where u.id = auth.uid();

  if v_email is distinct from 'adminguru.lughoheksplorer@gmail.com'
     or v_role is distinct from 'teacher' then
    return false;
  end if;

  select failed_attempts, locked_until
    into v_attempts, v_locked_until
  from public.teacher_pin_attempts
  where user_id = auth.uid()
  for update;

  if v_locked_until is not null and v_locked_until > now() then
    return false;
  end if;

  select pin_hash into v_hash
  from public.teacher_access_settings
  where id = 1;

  if v_hash is null then
    return false;
  end if;

  if extensions.crypt(p_pin, v_hash) = v_hash then
    delete from public.teacher_pin_attempts where user_id = auth.uid();
    return true;
  end if;

  if v_locked_until is not null and v_locked_until <= now() then
    v_attempts := 1;
  else
    v_attempts := coalesce(v_attempts, 0) + 1;
  end if;

  insert into public.teacher_pin_attempts(user_id, failed_attempts, locked_until, updated_at)
  values (
    auth.uid(),
    v_attempts,
    case when v_attempts >= 5 then now() + interval '15 minutes' else null end,
    now()
  )
  on conflict (user_id) do update
    set failed_attempts = excluded.failed_attempts,
        locked_until = excluded.locked_until,
        updated_at = excluded.updated_at;

  return false;
end;
$$;

revoke all on function public.verify_teacher_pin(text) from public, anon;
grant execute on function public.verify_teacher_pin(text) to authenticated;

-- Promote the one official teacher account if it already exists in Supabase Auth.
-- If it is created later, run this same UPDATE after account creation.
update public.profiles p
set role = 'teacher', email = u.email
from auth.users u
where p.id = u.id
  and lower(coalesce(u.email, '')) = 'adminguru.lughoheksplorer@gmail.com';

-- Configure the PIN separately using supabase/configure-teacher-pin.example.sql.
-- Never store the plain PIN in the frontend, repository, or VITE_* variables.
