-- Prepared for the activation review. Do not depend on the project's default grants.
revoke all privileges on table public.trama_student_progress, public.trama_ruta_progress
  from public, anon, authenticated, service_role;
grant select, insert, update on table public.trama_student_progress, public.trama_ruta_progress
  to service_role;

-- No direct client access is granted. If owner reads are intentionally enabled later,
-- the row must still belong to the verified user. Writes remain server-only.
create policy trama_student_owner_read on public.trama_student_progress
  for select to authenticated using (student_id = (select auth.uid()));
create policy trama_ruta_owner_read on public.trama_ruta_progress
  for select to authenticated using (student_id = (select auth.uid()));
