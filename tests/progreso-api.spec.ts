import { test, expect } from "@playwright/test";
import * as ruta from "../app/api/ruta/route";
import * as avance from "../app/api/avance/route";
import { emptyRutaState } from "../lib/ruta";
import { blank } from "../lib/learning";

for (const [path, handler] of [["ruta", ruta], ["avance", avance]] as const) {
  test("Contrato aislado de " + path, async () => {
    const url = "http://localhost/api/" + path;
    const original = globalThis.fetch;
    const env = { ...process.env };
    const state = path === "ruta" ? emptyRutaState : blank();
    const body = path === "ruta" ? { revision: 0, state } :
      { revision: 0, command: { type: "import", entries: {} } };
    const rows = new Map<string, { revision: number; state: unknown }>();
    function request(token?: string, json?: unknown) {
      return new Request(url, { method: json === undefined ? "GET" : "POST",
        headers: token ? { authorization: "Bearer " + token } : {},
        body: json === undefined ? undefined : JSON.stringify(json) });
    }
    try {
      delete process.env.NEXT_PUBLIC_SUPABASE_URL;
      expect((await handler.GET(request())).status).toBe(503);
      process.env.NEXT_PUBLIC_SUPABASE_URL = "http://localhost:54321";
      process.env.SUPABASE_SERVICE_ROLE_KEY = "fixture";
      globalThis.fetch = async (input, init) => {
        const target = new URL(String(input));
        if (target.pathname === "/auth/v1/user")
          return Response.json({ id: new Headers(init?.headers).get("authorization")!.slice(7), aud: "authenticated" });
        expect(target.pathname).toBe("/rest/v1/trama_" + (path === "ruta" ? "ruta" : "student") + "_progress");
        if (init?.method === "POST") {
          const row = JSON.parse(String(init.body));
          if (rows.has(row.student_id))
            return Response.json({ code: "23505" }, { status: 409 });
          rows.set(row.student_id, row);
          return Response.json({ revision: row.revision });
        }
        const id = target.searchParams.get("student_id")?.slice(3);
        expect(["uno","dos"]).toContain(id);
        const row = rows.get(id!);
        if (init?.method === "PATCH") {
          if (target.searchParams.get("revision") !== "eq." + row?.revision)
            return Response.json([]);
          const next = JSON.parse(String(init.body));
          rows.set(id!, next);
          return Response.json([{ revision: next.revision }]);
        }
        return Response.json(row ? [row] : []);
      };
      expect((await handler.GET(request())).status).toBe(401);
      expect((await handler.POST(request("uno", body))).status).toBe(200);
      expect((await handler.POST(request("uno", body))).status).toBe(409);
      expect((await (await handler.GET(request("dos"))).json()).revision).toBe(0);
      const invalid = await handler.POST(request("dos", { ...body, extra: true }));
      expect(invalid.status).toBe(400);
      expect(invalid.headers.get("cache-control")).toContain("no-store");
      const foreign = await handler.POST(request("dos", { ...body, student_id: "uno" }));
      expect(foreign.status).toBe(400);
      const oversized = request("dos", body);
      oversized.headers.set("content-length", String(33 * 1024 * 1024));
      expect((await handler.POST(oversized)).status).toBe(413);
      const crossOrigin = request("dos", body);
      crossOrigin.headers.set("origin", "https://example.test");
      expect((await handler.POST(crossOrigin)).status).toBe(403);
      expect(rows.size).toBe(1);
      for (const [owner, revision] of [["uno", 1], ["dos", 0]] as const) {
        const requests = Array.from({ length: 2 }, () =>
          handler.POST(request(owner, { ...body, revision })));
        const statuses = (await Promise.all(requests)).map(response => response.status);
        expect(statuses.sort()).toEqual([200, 409]);
        expect(rows.get(owner)?.revision).toBe(revision + 1);
      }
    } finally {
      globalThis.fetch = original;
      for (const key of ["NEXT_PUBLIC_SUPABASE_URL","SUPABASE_SERVICE_ROLE_KEY"])
        if (env[key] === undefined) delete process.env[key]; else process.env[key] = env[key];
    }
  });
}


test("La lectura limitada cuenta bytes sin depender de Content-Length", async () => {
  const { readProgressBody } = await import("../lib/progress-http");
  const req = new Request("http://localhost", { method: "POST", body: JSON.stringify("ññ") });
  const result = await readProgressBody(req, 4);
  expect(result).toBeInstanceOf(Response);
  expect((result as Response).status).toBe(413);
});
