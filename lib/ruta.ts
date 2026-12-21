export type RutaActivity = {
  id: string;
  unit: string;
  task: string;
  code: string;
  phase: string;
  family: string;
  hintAllowed: boolean;
  keyIdea?: string;
  prompt: string;
  hint?: string;
  criterion: string;
  explanation: string;
  variants?: Record<string, string>;
  sourceLesson?: string;
};
export type RutaTask = {
  id: string;
  unit: string;
  title: string;
  sourceLesson?: string;
  activities: RutaActivity[];
};
export type RutaUnit = {
  id: string;
  number: number;
  title: string;
  objective: string;
  tasks: RutaTask[];
  checkpoint?: { id: string; title: string; prompt: string; checklist?: string[] };
  quiz?: {
    id: string;
    title: string;
    items: { id: string; prompt: string; answer: string; sourceTask?: string }[];
  };
};
export type RutaContent = {
  stage: number;
  title: string;
  units: RutaUnit[];
};

export type ActivityResult = {
  status: "correct" | "review";
  attempts: number;
  hintUsed: boolean;
  confidence?: "low" | "mid" | "high";
  answer?: string;
  updatedAt: string;
};
export type RutaState = {
  version: 1;
  profile?: {
    area: string;
    areaCode: string;
    level: string;
    goal: string;
    minutes: string;
  };
  onboarded: boolean;
  results: Record<string, ActivityResult>;
  tool: {
    type: string;
    task: string;
    modality: string;
    chat: string;
    humanReview: string;
    updatedAt?: string;
  };
  practiceDays: string[];
};
export const emptyRutaState: RutaState = {
  version: 1,
  onboarded: false,
  results: {},
  tool: { type: "", task: "", modality: "", chat: "", humanReview: "" },
  practiceDays: [],
};
export const RUTA_STORAGE_KEY = "trama-ruta-v1";

export function parseRutaState(raw: string | null): RutaState {
  if (!raw) return emptyRutaState;
  try {
    const data = JSON.parse(raw) as Partial<RutaState>;
    if (data.version !== 1) return emptyRutaState;
    return {
      ...emptyRutaState,
      ...data,
      results: data.results ?? {},
      tool: { ...emptyRutaState.tool, ...(data.tool ?? {}) },
      practiceDays: Array.isArray(data.practiceDays) ? data.practiceDays : [],
    };
  } catch {
    return emptyRutaState;
  }
}

/** The same versioned JSON can later be stored per student in Supabase. */
export function serializeRutaState(state: RutaState) {
  return JSON.stringify(state);
}

export const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[«»“”"']/g, "")
    .replace(/\s+/g, " ")
    .trim();

export type ParsedItem = { key: string; text: string };

/** Extracts "(a) ...; (b) ..." or "(1) ...; (2) ..." item lists. */
export function parseItems(prompt: string): ParsedItem[] {
  const matches = [...prompt.matchAll(/\(([a-d]|\d)\)\s*/gi)];
  if (matches.length < 2) return [];
  return matches.map((match, index) => {
    const start = (match.index ?? 0) + match[0].length;
    const end = matches[index + 1]?.index ?? prompt.length;
    const text = prompt
      .slice(start, end)
      .replace(/[;.]\s*$/, "")
      .replace(/\s*Opciones:\s*$/i, "")
      .trim();
    return { key: match[1].toLowerCase(), text };
  }).filter((item) => item.text.length > 0);
}

export function parseLetterOptions(prompt: string): ParsedItem[] {
  const matches = [...prompt.matchAll(/\(([A-D])\)\s*/g)];
  if (matches.length < 2) return [];
  return matches.map((match, index) => {
    const start = (match.index ?? 0) + match[0].length;
    const end = matches[index + 1]?.index ?? prompt.length;
    return {
      key: match[1],
      text: prompt.slice(start, end).replace(/[;.]\s*$/, "").trim(),
    };
  });
}

export function parseMatchOptions(prompt: string): ParsedItem[] {
  const tail = prompt.split(/Opciones:\s*/i)[1] ?? "";
  const matches = [...tail.matchAll(/\(([W-Z])\)\s*/g)];
  return matches.map((match, index) => {
    const start = (match.index ?? 0) + match[0].length;
    const end = matches[index + 1]?.index ?? tail.length;
    return {
      key: match[1],
      text: tail.slice(start, end).replace(/[;.]\s*$/, "").trim(),
    };
  });
}

export function parseBank(prompt: string): string[] {
  const bank = prompt.match(/Banco:\s*\[([^\]]+)\]/i)?.[1];
  return bank ? bank.split("|").map((word) => word.trim()).filter(Boolean) : [];
}

export function promptWithoutBank(prompt: string) {
  return prompt
    .replace(/Banco:\s*\[[^\]]+\]\.\s*/i, "")
    .replace(/^Texto:\s*/i, "")
    .replace(/^Sin banco:\s*/i, "")
    .trim();
}

export function parseChecklist(criterion: string): string[] {
  const items = [...criterion.matchAll(/\[\s*\]\s*([^;]+)/g)].map((m) =>
    m[1].replace(/\.\s*$/, "").trim(),
  );
  return items.length ? items : [criterion.replace(/^\(checklist\):\s*/i, "")];
}

export function expectedLetter(criterion: string) {
  return criterion.match(/Opci[oó]n\s+([A-D])/i)?.[1]?.toUpperCase() ?? null;
}

export function expectedPairs(criterion: string): Record<string, string> {
  const pairs: Record<string, string> = {};
  for (const match of criterion.matchAll(/(\d)\s*[-–]\s*([W-Z])/g)) {
    pairs[match[1]] = match[2];
  }
  return pairs;
}

export function expectedOrder(criterion: string): string[] {
  const clean = criterion.replace(/\([^)]*\)/g, "");
  const arrows = clean.match(/(?:[a-d1-9]\s*(?:→|->)\s*)+[a-d1-9]/i)?.[0];
  if (!arrows) return [];
  return arrows.split(/→|->/).map((part) => part.trim().toLowerCase());
}

export function expectedSequence(criterion: string): string[] {
  return criterion
    .replace(/\s*\((?:nota|checklist)[^)]*\)\s*$/i, "")
    .split("/")
    .map((part) => part.trim())
    .filter(Boolean);
}

/**
 * Classification answers in the source appear as "Categoría: (a), (c). Otra: (b)."
 * or "1-F, 2-V" or "(1) Categoría; (2) Otra". Returns key -> category label.
 */
export function expectedClassification(
  criterion: string,
  itemKeys: string[],
): Record<string, string> {
  const result: Record<string, string> = {};
  const compact = [...criterion.matchAll(/([a-d1-9])\s*[-–]\s*([A-Za-zÁÉÍÓÚáéíóúñ ]+?)(?=,\s*[a-d1-9]\s*[-–]|\.|$)/gi)];
  if (compact.length >= itemKeys.length) {
    for (const match of compact) result[match[1].toLowerCase()] = match[2].trim();
    return result;
  }
  const perItem = [...criterion.matchAll(/\(([a-d1-9])\)\s*([^;.]+)/gi)];
  if (perItem.length >= itemKeys.length) {
    for (const match of perItem) result[match[1].toLowerCase()] = match[2].trim();
    return result;
  }
  for (const segment of criterion.split(".")) {
    const colon = segment.indexOf(":");
    if (colon < 1) continue;
    const label = segment.slice(0, colon).trim();
    const keys = [...segment.slice(colon + 1).matchAll(/\(([a-d1-9])\)/gi)].map((m) =>
      m[1].toLowerCase(),
    );
    for (const key of keys) result[key] = label;
  }
  return result;
}

export function masteryLabel(done: number, total: number) {
  if (total === 0 || done === 0) return "Por empezar";
  if (done < total) return "En camino";
  return "Lo tengo";
}
