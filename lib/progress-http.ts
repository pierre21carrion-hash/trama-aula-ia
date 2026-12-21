/** Private student progress is never eligible for shared or browser caching. */
export function progressJson(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}
export const fail = (status: number, message: string) => progressJson({ message }, status);

export async function readProgressBody(req: Request, limit: number): Promise<unknown> {
  const tooLarge = () => fail(413, "La copia supera el tamaño permitido.");
  if (Number(req.headers.get("content-length")) > limit) return tooLarge();
  const reader = req.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let text = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        return tooLarge();
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}
