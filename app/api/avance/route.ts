import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import {
  blank,
  entrySchema,
  entriesSchema,
  grade,
  snapshotSchema,
  unlocked,
  validId,
} from "@/lib/learning";
import { reviewed } from "@/lib/review";
const command = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("edit"),
    id: z.string().refine(validId),
    value: entrySchema,
  }),
  z.object({ type: z.literal("import"), entries: entriesSchema }),
  z.object({
    type: z.literal("exam"),
    module: z.number().int().min(0).max(9),
    answers: z.array(z.number().int()).length(5),
  }),
]);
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
  const rows = () => db.from("trama_student_progress");
  const { data: row, error: readError } = await rows()
    .select("revision,state")
    .eq("student_id", user.id)
    .maybeSingle();
  if (readError) return fail(503, "No se pudo consultar tu avance.");
  const revision = row?.revision ?? 0;
  let state = snapshotSchema.parse(row?.state ?? blank());
  if (req.method === "GET")
    return Response.json(
      { state, revision },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  const parsed = z
    .object({ revision: z.number().int().nonnegative(), command })
    .safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(400, "Solicitud de avance inválida.");
  if (revision !== parsed.data.revision)
    return fail(
      409,
      "Hay cambios en otro equipo. Exporta tu borrador y recarga.",
    );
  const c = parsed.data.command;
  let score;
  if (c.type === "exam") {
    try {
      const graded = grade(state, c.module, c.answers);
      state = graded.state;
      score = graded.score;
    } catch (e) {
      return fail(422, (e as Error).message);
    }
  } else if (c.type === "edit") {
    const module = c.id.startsWith("fase-") ? 9 : Number(c.id.split(".")[0]);
    if (!unlocked(module, state.exams))
      return fail(403, "Primero aprueba el módulo anterior.");
    state.entries[c.id] = c.value;
    if (c.value.done && !reviewed(c.id, state.entries))
      return fail(422, "Revisa el entregable y la rúbrica.");
  } else {
    const added = Object.keys(c.entries).filter((id) => !state.entries[id]);
    for (const id of added) state.entries[id] = { ...c.entries[id] };
    for (const id of added) {
      const module = id.startsWith("fase-") ? 9 : Number(id.split(".")[0]);
      const e = state.entries[id];
      if (state.exams[module] === "repetir") {
        e.done = false;
        e.seen = false;
        e.ratings = [];
        if (id.startsWith("fase-")) e.checks = [];
      } else if (e.done && !reviewed(id, state.entries)) e.done = false;
    }
  }
  const payload = { state, revision: revision + 1 };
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
    return fail(
      409,
      "Hay cambios en otro equipo. Exporta tu borrador y recarga.",
    );
  if (result.error) return fail(503, "No se pudo guardar el avance.");
  return Response.json({ ...payload, score });
}
export const GET = handle;
export const POST = handle;
