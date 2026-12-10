-- Run this in Supabase SQL Editor after V31 migration.
-- Replace the placeholder below with your own 4–12 digit PIN before executing.
-- The database stores only a bcrypt hash; the plain PIN is never added to the app source.

insert into public.teacher_access_settings (id, pin_hash, updated_at)
values (
  1,
  extensions.crypt('REPLACE_WITH_YOUR_4_TO_12_DIGIT_PIN', extensions.gen_salt('bf')),
  now()
)
on conflict (id) do update
set pin_hash = excluded.pin_hash,
    updated_at = now();
