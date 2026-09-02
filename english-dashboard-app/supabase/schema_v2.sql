-- English Learning Dashboard — v2 schema (multi-user, Supabase Auth, grades & rewards)
--
-- Run this once in the Supabase SQL editor, AFTER creating the 5 auth accounts
-- (Dashboard -> Authentication -> Users -> Add user) with these exact emails
-- and whatever passwords you choose (must match src/auth.js's PEOPLE list):
--   ricardo.13@family.edu, leilany.16@family.edu, hector.07@family.edu,
--   mama.03@family.edu, teacher@family.edu
--
-- This file does not touch the existing `classes` table or its data (left as
-- legacy, no longer surfaced in the UI). `readings`/`exercises` stay and keep
-- their existing public-read policies — only their write path changes further
-- down, from the old shared-password RPCs to real Supabase Auth.

create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('student', 'mom', 'teacher')),
  display_name text not null,
  emoji text not null default '🙂',
  age int,
  level text,
  hours_goal int not null default 600,
  created_at timestamptz not null default now()
);

create table if not exists grades (
  id bigint generated always as identity primary key,
  student_id uuid not null references profiles (id) on delete cascade,
  reading int not null check (reading between 0 and 100),
  speaking int not null check (speaking between 0 and 100),
  writing int not null check (writing between 0 and 100),
  listening int not null check (listening between 0 and 100),
  attitude int not null check (attitude between 0 and 100),
  homework_done boolean not null default false,
  homework_grade int check (homework_grade between 0 and 100),
  comment text,
  duration_hours numeric not null default 1,
  lesson_date date not null default current_date,
  created_by uuid references profiles (id),
  created_at timestamptz not null default now()
);

create table if not exists tasks (
  id bigint generated always as identity primary key,
  student_id uuid not null references profiles (id) on delete cascade,
  type text not null check (type in ('reading', 'video', 'quiz')),
  title text not null,
  description text,
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'graded')),
  grade int check (grade between 0 and 100),
  comment text,
  created_by uuid references profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Maintained automatically by recompute_student_rewards() below — never
-- written to directly by the client.
create table if not exists stars (
  student_id uuid primary key references profiles (id) on delete cascade,
  reading_stars numeric not null default 0,
  writing_stars numeric not null default 0,
  listening_stars numeric not null default 0,
  attitude_stars numeric not null default 0,
  total_stars numeric not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists rewards (
  student_id uuid primary key references profiles (id) on delete cascade,
  gems int not null default 0,
  purple_gems int not null default 0,
  updated_at timestamptz not null default now()
);

-- ROLE HELPER — security definer so it can read `profiles` without recursing
-- into the RLS policy that itself calls my_role().
create or replace function my_role()
returns text
language sql
security definer
stable
set search_path = public
as $$
  select role from profiles where id = auth.uid();
$$;

-- REWARDS ENGINE — recomputed from scratch on every grades/tasks change, so
-- edits and deletes can never leave stale or double-counted totals behind.
--   stars: sum(category)/100*5 across all of the student's grades
--   gems: 1 per 3 tasks marked 'graded'
--   purple gems: 1 per 15 accumulated attitude stars
create or replace function recompute_student_rewards(p_student_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_reading numeric;
  v_writing numeric;
  v_listening numeric;
  v_attitude numeric;
  v_graded_tasks int;
begin
  select coalesce(sum(reading) / 100.0 * 5, 0),
         coalesce(sum(writing) / 100.0 * 5, 0),
         coalesce(sum(listening) / 100.0 * 5, 0),
         coalesce(sum(attitude) / 100.0 * 5, 0)
    into v_reading, v_writing, v_listening, v_attitude
    from grades
    where student_id = p_student_id;

  insert into stars (student_id, reading_stars, writing_stars, listening_stars, attitude_stars, total_stars, updated_at)
  values (p_student_id, v_reading, v_writing, v_listening, v_attitude, v_reading + v_writing + v_listening, now())
  on conflict (student_id) do update set
    reading_stars = excluded.reading_stars,
    writing_stars = excluded.writing_stars,
    listening_stars = excluded.listening_stars,
    attitude_stars = excluded.attitude_stars,
    total_stars = excluded.total_stars,
    updated_at = now();

  select count(*) into v_graded_tasks from tasks where student_id = p_student_id and status = 'graded';

  insert into rewards (student_id, gems, purple_gems, updated_at)
  values (p_student_id, v_graded_tasks / 3, floor(v_attitude / 15)::int, now())
  on conflict (student_id) do update set
    gems = excluded.gems,
    purple_gems = excluded.purple_gems,
    updated_at = now();
end;
$$;

create or replace function trg_recompute_rewards()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform recompute_student_rewards(coalesce(new.student_id, old.student_id));
  return null;
end;
$$;

drop trigger if exists grades_recompute_rewards on grades;
create trigger grades_recompute_rewards
after insert or update or delete on grades
for each row execute function trg_recompute_rewards();

drop trigger if exists tasks_recompute_rewards on tasks;
create trigger tasks_recompute_rewards
after insert or update or delete on tasks
for each row execute function trg_recompute_rewards();

-- RLS
alter table profiles enable row level security;
alter table grades enable row level security;
alter table tasks enable row level security;
alter table stars enable row level security;
alter table rewards enable row level security;

drop policy if exists "Profiles select" on profiles;
create policy "Profiles select" on profiles for select
  using (auth.uid() = id or my_role() in ('teacher', 'mom'));

drop policy if exists "Profiles update" on profiles;
create policy "Profiles update" on profiles for update
  using (auth.uid() = id or my_role() = 'teacher');

drop policy if exists "Grades select" on grades;
create policy "Grades select" on grades for select
  using (student_id = auth.uid() or my_role() in ('teacher', 'mom'));

drop policy if exists "Grades insert" on grades;
create policy "Grades insert" on grades for insert
  with check (my_role() = 'teacher');

drop policy if exists "Grades update" on grades;
create policy "Grades update" on grades for update
  using (my_role() = 'teacher');

drop policy if exists "Tasks select" on tasks;
create policy "Tasks select" on tasks for select
  using (student_id = auth.uid() or my_role() in ('teacher', 'mom'));

drop policy if exists "Tasks insert" on tasks;
create policy "Tasks insert" on tasks for insert
  with check (my_role() = 'teacher');

drop policy if exists "Tasks update" on tasks;
create policy "Tasks update" on tasks for update
  using (my_role() = 'teacher');

drop policy if exists "Stars select" on stars;
create policy "Stars select" on stars for select
  using (student_id = auth.uid() or my_role() in ('teacher', 'mom'));

drop policy if exists "Rewards select" on rewards;
create policy "Rewards select" on rewards for select
  using (student_id = auth.uid() or my_role() in ('teacher', 'mom'));
-- No insert/update policies on stars/rewards: only the SECURITY DEFINER
-- recompute function above (which bypasses RLS) writes to them.

-- READINGS / EXERCISES — move off the shared-password RPC scheme onto real auth
drop policy if exists "Teacher write readings" on readings;
create policy "Teacher write readings" on readings for insert
  with check (my_role() = 'teacher');
drop policy if exists "Teacher update readings" on readings;
create policy "Teacher update readings" on readings for update
  using (my_role() = 'teacher');

drop policy if exists "Teacher write exercises" on exercises;
create policy "Teacher write exercises" on exercises for insert
  with check (my_role() = 'teacher');
drop policy if exists "Teacher update exercises" on exercises;
create policy "Teacher update exercises" on exercises for update
  using (my_role() = 'teacher');

-- CLEANUP — retire the shared admin-password auth scheme, fully replaced by
-- Supabase Auth + the RLS policies above.
drop function if exists add_class(text, text, int, int, int, int, int, int, boolean, boolean, boolean, text);
drop function if exists upsert_reading(text, int, int, text, text, text);
drop function if exists add_exercise(text, int, int, text, text, text);
drop function if exists check_admin_password(text);
drop table if exists app_config;

-- Note: the old `classes` table and its rows are left untouched — it's simply
-- no longer read from or written to by the app.

-- LINK AUTH USERS TO PROFILES
-- Run this block AFTER creating the 5 accounts above in Supabase Auth. Safe
-- to re-run (idempotent via ON CONFLICT).
insert into profiles (id, role, display_name, emoji, age, level, hours_goal)
select id, 'student', 'Ricardo', '👦', 13, 'A1', 600 from auth.users where email = 'ricardo.13@family.edu'
on conflict (id) do nothing;

insert into profiles (id, role, display_name, emoji, age, level, hours_goal)
select id, 'student', 'Leilany', '👧', 16, 'A1', 600 from auth.users where email = 'leilany.16@family.edu'
on conflict (id) do nothing;

insert into profiles (id, role, display_name, emoji, age, level, hours_goal)
select id, 'student', 'Héctor', '👦', 7, 'A1', 600 from auth.users where email = 'hector.07@family.edu'
on conflict (id) do nothing;

insert into profiles (id, role, display_name, emoji)
select id, 'mom', 'Mom', '👩' from auth.users where email = 'mama.03@family.edu'
on conflict (id) do nothing;

insert into profiles (id, role, display_name, emoji)
select id, 'teacher', 'Teacher', '👨‍🏫' from auth.users where email = 'teacher@family.edu'
on conflict (id) do nothing;
