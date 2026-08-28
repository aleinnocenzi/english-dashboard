-- English Learning Dashboard — database schema
-- Run this once in the Supabase SQL editor (Project -> SQL Editor -> New query).

create table if not exists app_config (
  key text primary key,
  value text not null
);

insert into app_config (key, value)
values ('admin_password', 'marifer2025')
on conflict (key) do nothing;

create table if not exists classes (
  id bigint generated always as identity primary key,
  student text not null check (student in ('hector', 'ricardo')),
  reading int not null,
  session int not null,
  reading_stars int not null default 0,
  speaking_stars int not null default 0,
  grammar_stars int not null default 0,
  vocabulary_stars int not null default 0,
  task1 boolean not null default true,
  task2 boolean not null default true,
  task3 boolean not null default false,
  class_date text not null,
  created_at timestamptz not null default now()
);

create table if not exists readings (
  id bigint generated always as identity primary key,
  reading int not null,
  session int not null,
  idioma text not null default 'es',
  title text not null,
  text text not null,
  created_at timestamptz not null default now(),
  unique (reading, session)
);

create table if not exists exercises (
  id bigint generated always as identity primary key,
  reading int not null,
  session int not null,
  type text not null,
  description text not null,
  class_date text not null,
  created_at timestamptz not null default now()
);

alter table classes enable row level security;
alter table readings enable row level security;
alter table exercises enable row level security;
alter table app_config enable row level security;

-- Everyone (the 4 of you, using the public anon key) can read the dashboards.
-- There are intentionally no insert/update/delete policies below, so direct
-- table writes from the browser are blocked — all writes must go through the
-- SECURITY DEFINER functions further down, which check the admin password
-- server-side before touching any data.
drop policy if exists "Public read classes" on classes;
create policy "Public read classes" on classes for select using (true);

drop policy if exists "Public read readings" on readings;
create policy "Public read readings" on readings for select using (true);

drop policy if exists "Public read exercises" on exercises;
create policy "Public read exercises" on exercises for select using (true);

-- app_config is never read directly by the client, only by the functions below.

create or replace function check_admin_password(p_password text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from app_config where key = 'admin_password' and value = p_password
  );
$$;

create or replace function add_class(
  p_password text,
  p_student text,
  p_reading int,
  p_session int,
  p_reading_stars int,
  p_speaking_stars int,
  p_grammar_stars int,
  p_vocabulary_stars int,
  p_task1 boolean,
  p_task2 boolean,
  p_task3 boolean,
  p_class_date text
)
returns classes
language plpgsql
security definer
set search_path = public
as $$
declare
  new_row classes;
begin
  if not check_admin_password(p_password) then
    raise exception 'Invalid password';
  end if;

  insert into classes (
    student, reading, session,
    reading_stars, speaking_stars, grammar_stars, vocabulary_stars,
    task1, task2, task3, class_date
  )
  values (
    p_student, p_reading, p_session,
    p_reading_stars, p_speaking_stars, p_grammar_stars, p_vocabulary_stars,
    p_task1, p_task2, p_task3, p_class_date
  )
  returning * into new_row;

  return new_row;
end;
$$;

create or replace function upsert_reading(
  p_password text,
  p_reading int,
  p_session int,
  p_idioma text,
  p_title text,
  p_text text
)
returns readings
language plpgsql
security definer
set search_path = public
as $$
declare
  new_row readings;
begin
  if not check_admin_password(p_password) then
    raise exception 'Invalid password';
  end if;

  insert into readings (reading, session, idioma, title, text)
  values (p_reading, p_session, p_idioma, p_title, p_text)
  on conflict (reading, session)
  do update set idioma = excluded.idioma, title = excluded.title, text = excluded.text
  returning * into new_row;

  return new_row;
end;
$$;

create or replace function add_exercise(
  p_password text,
  p_reading int,
  p_session int,
  p_type text,
  p_description text,
  p_class_date text
)
returns exercises
language plpgsql
security definer
set search_path = public
as $$
declare
  new_row exercises;
begin
  if not check_admin_password(p_password) then
    raise exception 'Invalid password';
  end if;

  insert into exercises (reading, session, type, description, class_date)
  values (p_reading, p_session, p_type, p_description, p_class_date)
  returning * into new_row;

  return new_row;
end;
$$;

grant execute on function check_admin_password(text) to anon;
grant execute on function add_class(text, text, int, int, int, int, int, int, boolean, boolean, boolean, text) to anon;
grant execute on function upsert_reading(text, int, int, text, text, text) to anon;
grant execute on function add_exercise(text, int, int, text, text, text) to anon;
