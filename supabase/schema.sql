-- supabase/schema.sql (run in Supabase SQL Editor)
create extension if not exists "uuid-ossp";

create table if not exists admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamp default now()
);

create table if not exists questions (
  id uuid primary key default uuid_generate_v4(),
  difficulty text not null check (difficulty in ('easy','medium','hard')),
  question text not null,
  options jsonb not null,
  answer_index int not null check (answer_index between 0 and 3),
  explanation text,
  created_at timestamp default now()
);

create table if not exists attempts (
  id uuid primary key default uuid_generate_v4(),
  client_id text not null,
  total int not null,
  correct int not null,
  accuracy int not null,
  time_taken int not null,
  created_at timestamp default now()
);

create table if not exists attempt_answers (
  id uuid primary key default uuid_generate_v4(),
  attempt_id uuid not null references attempts(id) on delete cascade,
  question_id uuid not null references questions(id) on delete restrict,
  user_index int check (user_index between 0 and 3),
  is_correct boolean not null,
  created_at timestamp default now()
);

alter table admin_users enable row level security;
alter table questions enable row level security;
alter table attempts enable row level security;
alter table attempt_answers enable row level security;

create policy if not exists "admin_users_read_authenticated"
on admin_users for select
to authenticated
using (true);

create policy if not exists "questions_read_all"
on questions for select
to anon, authenticated
using (true);

create policy if not exists "questions_write_admin_only"
on questions for all
to authenticated
using (exists (select 1 from admin_users au where au.user_id = auth.uid()));

create policy if not exists "attempts_read_all"
on attempts for select
to anon, authenticated
using (true);

create policy if not exists "attempts_insert_all"
on attempts for insert
to anon, authenticated
with check (true);

create policy if not exists "attempt_answers_read_all"
on attempt_answers for select
to anon, authenticated
using (true);

create policy if not exists "attempt_answers_insert_all"
on attempt_answers for insert
to anon, authenticated
with check (true);
