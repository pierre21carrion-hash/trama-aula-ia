create table public.trama_student_progress (
  student_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 0 check (revision >= 0),
  state jsonb not null default '{"entries":{},"exams":{}}'::jsonb
);
alter table public.trama_student_progress enable row level security;
revoke all on public.trama_student_progress from public, anon, authenticated;
grant select, insert, update on public.trama_student_progress to service_role;
