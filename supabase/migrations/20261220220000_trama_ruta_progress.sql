-- Ruta Etapa 1: estado de ruta por estudiante (JSON versionado, mismo
-- formato que el guardado local). Patrón idéntico a trama_student_progress:
-- RLS activado, sin acceso para anon/authenticated; solo el servidor
-- (service_role) lee/escribe tras verificar el token del estudiante.
create table public.trama_ruta_progress (
  student_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 0 check (revision >= 0),
  state jsonb not null default '{"version":2,"onboarded":false,"results":{},"toolPieces":{},"quizResults":{},"practiceDays":[]}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.trama_ruta_progress enable row level security;
revoke all on public.trama_ruta_progress from public, anon, authenticated;
grant select, insert, update on public.trama_ruta_progress to service_role;
