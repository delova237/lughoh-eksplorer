-- Akun username + nama + password (lintas perangkat). Jalankan sekali di Supabase → SQL Editor.
create extension if not exists pgcrypto with schema extensions;
create table if not exists public.app_accounts(username text primary key,full_name text not null,pass_hash text not null,created_at timestamptz not null default now());
create table if not exists public.app_progress(username text primary key references public.app_accounts(username) on delete cascade,data jsonb not null default '{}',updated_at timestamptz not null default now());
alter table public.app_accounts enable row level security;alter table public.app_progress enable row level security;
revoke all on public.app_accounts,public.app_progress from anon,authenticated;

create or replace function public.app_register(p_username text,p_name text,p_hash text) returns json language plpgsql security definer set search_path=public,extensions as $$
begin
 p_username:=lower(trim(p_username));
 if p_username !~ '^[a-z0-9_.]{3,20}$' or length(trim(p_name))<2 or length(p_hash)<>64 then raise exception 'invalid_input'; end if;
 insert into app_accounts(username,full_name,pass_hash) values(p_username,trim(p_name),crypt(p_hash,gen_salt('bf')));
 return json_build_object('name',trim(p_name));
exception when unique_violation then raise exception 'username_taken';
end$$;

create or replace function public.app_login(p_username text,p_hash text) returns json language plpgsql security definer set search_path=public,extensions as $$
declare n text;
begin
 select full_name into n from app_accounts where username=lower(trim(p_username)) and pass_hash=crypt(p_hash,pass_hash);
 if n is null then return null; end if;
 return json_build_object('name',n);
end$$;

create or replace function public.app_get_progress(p_username text,p_hash text) returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare d jsonb;
begin
 select p.data into d from app_accounts a join app_progress p on p.username=a.username where a.username=lower(trim(p_username)) and a.pass_hash=crypt(p_hash,a.pass_hash);
 return d;
end$$;

create or replace function public.app_save_progress(p_username text,p_hash text,p_data jsonb) returns void language plpgsql security definer set search_path=public,extensions as $$
begin
 if not exists(select 1 from app_accounts where username=lower(trim(p_username)) and pass_hash=crypt(p_hash,pass_hash)) then raise exception 'forbidden'; end if;
 insert into app_progress(username,data,updated_at) values(lower(trim(p_username)),p_data,now()) on conflict(username) do update set data=excluded.data,updated_at=now();
end$$;

revoke all on function public.app_register,public.app_login,public.app_get_progress,public.app_save_progress from public;
grant execute on function public.app_register,public.app_login,public.app_get_progress,public.app_save_progress to anon,authenticated;
