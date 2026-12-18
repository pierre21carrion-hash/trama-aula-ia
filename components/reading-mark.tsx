"use client";

import { useEffect } from "react";
import { useCourse } from "./store";

export function ReadingMark({ id }: { id: string }) {
  const { entries, ready, update } = useCourse();
  const seen = entries[id]?.seen;
  const read = !!entries[id]?.read;
  useEffect(() => {
    if (ready && !seen) update(id, (entry) => ({ ...entry, seen: true }));
  }, [id, ready, seen, update]);

  return (
    <button
      type="button"
      className="button"
      aria-pressed={read}
      disabled={!ready}
      onClick={() =>
        update(id, (entry) => ({ ...entry, seen: true, read: !entry.read }))
      }
    >
      {read ? "Marcado como leído" : "Marcar como leído"}
    </button>
  );
}
