import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

/**
 * Sincronización opcional del estado de la Ruta por estudiante.
 * Mismo patrón seguro que /api/avance: token verificado en servidor,
 * aislamiento por student_id, revisión para conflictos entre dispositivos
 * y clave de servicio solo en servidor. Sin variables configuradas
 * responde 503 y la ruta sigue funcionando con guardado local.
 */
const resultSchema = z.object({
  status: z.enum(["correct", "review"]),
  attempts: z.number().int().min(0).max(100),
  hintUsed: z.boolean(),
  confidence: z.enum(["low", "mid", "high"]).optional(),
  answer: z.string().max(4000).optional(),
  dueAt: z.string().max(40).optional(),
  intervalDays: z.number().min(0).max(365).optional(),
  reviews: z.number().int().min(0).max(1000).optional(),
  updatedAt: z.string().max(40),
});
const stateSchema = z.object({
  version: z.literal(2),
  profile: z
    .object({
      area: z.string().max(120),
      areaCode: z.string().max(4),
      level: z.string().max(120),
      goal: z.string().max(120),
      minutes: z.string().max(120),
    })
    .optional(),
  onboarded: z.boolean(),
  results: z.record(z.string().max(20), resultSchema),
  toolPieces: z.record(
    z.string().max(10),
    z.object({
      fields: z.record(z.string().max(20), z.string().max(4000)),
      checks: z.array(z.boolean()).max(20),
      updatedAt: z.string().max(40).optional(),
    }),
  ),
  quizResults: z.record(
    z.string().max(20),
    z.object({
      status: z.enum(["correct", "review"]),
      answer: z.string().max(4000).optional(),
      updatedAt: z.string().max(40),
    }),
  ),
  practiceDays: z.array(z.string().max(10)).max(2000),
  resume: z
    .object({ taskId: z.string().max(20), activityId: z.string().max(20) })
    .optional(),
  updatedAt: z.string().max(40).optional(),
});

const fail = (status: number, message: string) =>
  Response.json({ message }, { status });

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
  if (req.method === "GET") {
    const parsed = stateSchema.safeParse(row?.state);
    return Response.json(
      { state: parsed.success ? parsed.data : null, revision },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  }
  const parsed = z
    .object({
      revision: z.number().int().nonnegative(),
      state: stateSchema,
    })
    .safeParse(await req.json().catch(() => null));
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
  return Response.json({ revision: revision + 1 });
}
export const GET = handle;
export const POST = handle;
