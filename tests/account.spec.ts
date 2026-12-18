import { test, expect } from "@playwright/test";
import { GET, POST } from "../app/api/avance/route";
import { blank, fresh } from "../lib/learning";

test("La API verifica la sesión, la fila del titular y las reglas del módulo", async () => {
  // Sustituto de Auth y PostgREST para verificar el contrato antes de activar un proyecto.
  const original = globalThis.fetch,
    url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const user = "c9e4589c-0c13-4f3f-bade-0fd58fb82b05";
  const state = blank();
  state.entries["0.1"] = { ...fresh(), fields: ["privado"] };
  process.env.NEXT_PUBLIC_SUPABASE_URL = "http://127.0.0.1:54321";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-server-key";
  let lookups = 0;
  globalThis.fetch = async (input, init) => {
    const endpoint = new URL(
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url,
    );
    if (endpoint.pathname === "/auth/v1/user") {
      expect(new Headers(init?.headers).get("authorization")).toBe(
        "Bearer student-token",
      );
      return Response.json({
        id: user,
        aud: "authenticated",
        email: "alumno@example.test",
      });
    }
    expect(endpoint.pathname).toBe("/rest/v1/trama_student_progress");
    expect(endpoint.searchParams.get("student_id")).toBe("eq." + user);
    if (init?.method === "PATCH") {
      const saved = JSON.parse(String(init.body));
      expect(saved.state.entries["1.1"]).toEqual(fresh());
      expect(saved.revision).toBe(4);
      return Response.json([{ revision: 4 }]);
    }
    lookups++;
    return Response.json([{ revision: 3, state }]);
  };
  const req = (body: unknown) =>
    new Request("http://localhost/api/avance", {
      method: "POST",
      headers: {
        Authorization: "Bearer student-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
  try {
    expect((await GET(new Request("http://localhost/api/avance"))).status).toBe(
      401,
    );
    const loaded = await GET(
      new Request("http://localhost/api/avance", {
        headers: { Authorization: "Bearer student-token" },
      }),
    );
    expect(await loaded.json()).toEqual({ state, revision: 3 });
    expect(
      (
        await POST(
          req({
            revision: 2,
            command: { type: "edit", id: "0.1", value: fresh() },
          }),
        )
      ).status,
    ).toBe(409);
    expect(
      (
        await POST(
          req({
            revision: 3,
            command: { type: "edit", id: "1.1", value: fresh() },
          }),
        )
      ).status,
    ).toBe(200);
    expect(
      (
        await POST(
          req({
            revision: 3,
            command: {
              type: "edit",
              id: "0.1",
              value: { ...fresh(), seen: true, done: true },
            },
          }),
        )
      ).status,
    ).toBe(422);
    expect(lookups).toBe(4);
  } finally {
    globalThis.fetch = original;
    if (url === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = url;
    if (secret === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = secret;
  }
});
