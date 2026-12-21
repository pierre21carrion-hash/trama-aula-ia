import { emptyRutaState, type RutaState } from "./ruta";

export function rutaStorageKey(base: string, owner: string | null) {
  return owner ? base + ":" + owner : base;
}

/** Opening a signed-in notebook must not replace either divergent copy. */
export function reconcileRuta(local: RutaState, remote: RutaState | null) {
  if (!remote) return "upload";
  if (JSON.stringify(local) === JSON.stringify(remote)) return "equal";
  if (JSON.stringify(local) === JSON.stringify(emptyRutaState)) return "download";
  return "conflict";
}
