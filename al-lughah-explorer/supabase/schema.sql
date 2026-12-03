-- Al-Lughah Explorer: jalankan seluruh skrip ini di Supabase SQL Editor.
-- Role default selalu student. Administrator harus mempromosikan akun guru secara manual.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Pengguna',
  email text,
  role text not null default 'student' check (role in ('student','teacher','admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists email text;

-- Backfill email for accounts created before this column was added.
update public.profiles p set email = u.email from auth.users u where p.id = u.id and (p.email is null or p.email = '');

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name','Pengguna'), new.email, 'student')
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.sync_auth_user_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles
  set email = new.email,
      full_name = coalesce(new.raw_user_meta_data->>'full_name', full_name)
  where id = new.id;
  return new;
end;
$$;
drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated after update of email, raw_user_meta_data on auth.users
for each row execute procedure public.sync_auth_user_profile();

create table if not exists public.student_progress (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  progress jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create or replace function public.current_app_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;

alter table public.profiles enable row level security;
alter table public.student_progress enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles for select to authenticated
using (id = auth.uid() or public.current_app_role() in ('teacher','admin'));
drop policy if exists "Users can update own name" on public.profiles;
create policy "Users can update own name" on public.profiles for update to authenticated
using (id = auth.uid()) with check (id = auth.uid() and role = public.current_app_role());

drop policy if exists "Students read own progress, teachers read all" on public.student_progress;
create policy "Students read own progress, teachers read all" on public.student_progress for select to authenticated
using (user_id = auth.uid() or public.current_app_role() in ('teacher','admin'));
drop policy if exists "Students insert own progress" on public.student_progress;
create policy "Students insert own progress" on public.student_progress for insert to authenticated
with check (user_id = auth.uid() and public.current_app_role() = 'student');
drop policy if exists "Students update own progress" on public.student_progress;
create policy "Students update own progress" on public.student_progress for update to authenticated
using (user_id = auth.uid() and public.current_app_role() = 'student')
with check (user_id = auth.uid() and public.current_app_role() = 'student');

-- Aktifkan Realtime untuk pemantauan perubahan profil dan progres (idempotent).
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='student_progress') then
      alter publication supabase_realtime add table public.student_progress;
    end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='profiles') then
      alter publication supabase_realtime add table public.profiles;
    end if;
  end if;
end $$;

-- Setelah membuat akun melalui halaman register, promosikan akun guru secara manual:
-- update public.profiles set role = 'teacher' where id = 'UUID_AKUN_GURU';
