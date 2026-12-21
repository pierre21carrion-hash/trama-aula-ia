"use client";
import { useState } from "react";
import { account } from "@/lib/account";
import { backupSchema, type Snapshot } from "@/lib/learning";
import { useCourse } from "./store";
export function Backup() {
  const { entries, exams, restore, ready, email, logout } = useCourse(),
    [pending, preview] = useState<Snapshot | null>(null),
    [msg, message] = useState(""),
    [login, address] = useState(""),
    [password, secret] = useState(""),
    [busy, working] = useState(false);
  async function auth(signup: boolean) {
    if (!account) return;
    working(true);
    try {
      const credentials = { email: login.trim(), password };
      const r = signup
        ? await account.auth.signUp({
            ...credentials,
            options: { emailRedirectTo: location.origin + "/progreso" },
          })
        : await account.auth.signInWithPassword(credentials);
      message(
        r.error
          ? "No se pudo completar el acceso. Revisa el correo y la contraseña."
          : signup
            ? "Revisa tu correo para confirmar la cuenta."
            : "Sesión iniciada.",
      );
    } finally {
      working(false);
    }
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob(
        [
          JSON.stringify(
            { curso: "trama", version: 1, avance: { entries, exams } },
            null,
            2,
          ),
        ],
        { type: "application/json" },
      ),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "trama-avance.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <section className="review">
      <h2>Guardar y recuperar mi avance</h2>
      <p>
        La copia conserva tus lecturas y también tus respuestas, proyecto y
        evaluaciones anteriores, aunque ya no se muestren en la biblioteca.
      </p>
      <button className="button secondary" disabled={!ready} onClick={download}>
        Exportar avance JSON
      </button>
      <label className="field">
        Importar copia de avance
        <input
          type="file"
          disabled={!ready || busy}
          accept=".json,application/json"
          onChange={async (ev) => {
            const file = ev.target.files?.[0];
            ev.target.value = "";
            preview(null);
            message("");
            if (!file) return;
            try {
              if (file.size > 32 * 1024 * 1024) throw Error();
              const parsed = backupSchema.parse(JSON.parse(await file.text()));
              preview(parsed.avance);
            } catch {
              message("Archivo incompatible. Tu avance sigue intacto.");
            }
          }}
        />
      </label>
      {pending && (
        <div>
          <p>
            {Object.keys(pending.entries).length} registros.{" "}
            {email
              ? "Se incorporarán los borradores ausentes. Los aprobados de la cuenta se verifican en el servidor."
              : "Esta copia reemplazará el avance local. Puedes exportarlo antes de continuar."}
          </p>
          <button
            className="button primary"
            disabled={busy}
            onClick={async () => {
              working(true);
              try {
                await restore(pending);
                preview(null);
                message("Copia importada.");
              } catch (e) {
                message((e as Error).message);
              } finally {
                working(false);
              }
            }}
          >
            Confirmar importación
          </button>{" "}
          <button className="button secondary" onClick={() => preview(null)}>
            Cancelar
          </button>
        </div>
      )}
      {account && (
        <div>
          <h3>Mi cuenta</h3>
          {email ? (
            <>
              <p>Sesión de {email}</p>
              <button
                className="button secondary"
                onClick={() => logout().catch((e) => message(e.message))}
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void auth(false);
              }}
            >
              <p>
                Para llevar tus borradores locales a la cuenta, exporta una
                copia antes de entrar e impórtala después.
              </p>
              <label className="field">
                Correo
                <input
                  type="email"
                  required
                  value={login}
                  onChange={(e) => address(e.target.value)}
                />
              </label>
              <label className="field">
                Contraseña
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => secret(e.target.value)}
                />
              </label>
              <button className="button primary" disabled={busy}>
                Entrar
              </button>{" "}
              <button
                type="button"
                className="button secondary"
                disabled={busy || !login || !password}
                onClick={() => auth(true)}
              >
                Crear cuenta
              </button>
            </form>
          )}
        </div>
      )}
      <p role="status">{msg}</p>
    </section>
  );
}
