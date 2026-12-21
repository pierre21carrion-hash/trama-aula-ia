import { rutaByteLimit, rutaStateSchema as stateSchema } from "@/lib/ruta-schema";
import { fail, privateProgressHandler, progressJson, readProgressBody } from "@/lib/progress-http";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

/**
 * Sincronización opcional del estado de la Ruta por estudiante.
 * Mismo patrón seguro que /api/avance: token verificado en servidor,
 * aislamiento por student_id, revisión para conflictos entre dispositivos
 * y clave de servicio solo en servidor. Sin variables configuradas
 * responde 503 y la ruta sigue funcionando con guardado local.
 */
async function handle(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !secret)
    return fail(503, "La sincronización está pendiente de activación.");
  const token = req.headers.get("authorization")?.match(/^Bearer (\S+)$/)?.[1];
  if (!token) return fail(401, "Inicia sesión.");
  const db = createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const {
    data: { user },
    error,
  } = await db.auth.getUser(token);
  if (error || !user) return fail(401, "La sesión ha caducado.");
  const rows = () => db.from("trama_ruta_progress");
  const { data: row, error: readError } = await rows()
    .select("revision,state")
    .eq("student_id", user.id)
    .maybeSingle();
  if (readError) return fail(503, "No se pudo consultar tu ruta.");
  const revision = row?.revision ?? 0;
  const stored = stateSchema.safeParse(row?.state);
  if (row && !stored.success) return fail(503, "No se pudo leer la ruta guardada.");
  if (req.method === "GET") {
    return progressJson({ state: stored.success ? stored.data : null, revision });
  }
  const body = await readProgressBody(req, rutaByteLimit + 1024);
  if (body instanceof Response) return body;
  const parsed = z
    .strictObject({
      revision: z.number().int().nonnegative(),
      state: stateSchema,
    })
    .safeParse(body);
  if (!parsed.success) return fail(400, "Solicitud de ruta inválida.");
  if (revision !== parsed.data.revision)
    return fail(409, "Hay cambios en otro equipo. Recarga para continuar.");
  const payload = {
    state: parsed.data.state,
    revision: revision + 1,
    updated_at: new Date().toISOString(),
  };
  const result = row
    ? await rows()
        .update(payload)
        .eq("student_id", user.id)
        .eq("revision", revision)
        .select("revision")
        .maybeSingle()
    : await rows()
        .insert({ ...payload, student_id: user.id })
        .select("revision")
        .single();
  if (result.error?.code === "23505" || (!result.data && !result.error))
    return fail(409, "Hay cambios en otro equipo. Recarga para continuar.");
  if (result.error) return fail(503, "No se pudo guardar tu ruta.");
  return progressJson({ revision: revision + 1 });
}
export const GET = privateProgressHandler(handle);
export const POST = GET;
