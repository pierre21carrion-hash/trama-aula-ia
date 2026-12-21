import { legacyToolSchema, rutaByteLimit, rutaStateSchema } from "./ruta-schema";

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
  criterionType?: string;
  explanation: string;
  variants?: Record<string, string>;
  reviewTarget?: string;
  interleavesFrom?: string;
  sourceLesson?: string;
};
export type RutaTask = {
  id: string;
  unit: string;
  title: string;
  sourceLesson?: string;
  activities: RutaActivity[];
};
export type RutaCheckpoint = {
  id: string;
  unit: string;
  piece: number;
  title: string;
  prompt: string;
  checklist?: string[];
};
export type RutaUnit = {
  id: string;
  number: number;
  title: string;
  objective: string;
  sourceLessons?: string[];
  tasks: RutaTask[];
  checkpoint?: RutaCheckpoint;
  quiz?: {
    id: string;
    title: string;
    items: { id: string; prompt: string; answer: string; sourceTask?: string }[];
  };
};
export type RutaContent = {
  stage: number;
  title: string;
  transversalRule?: string;
  areas?: Record<string, string>;
  units: RutaUnit[];
};

export type Confidence = "low" | "mid" | "high";
export type ActivityResult = {
  status: "correct" | "review";
  attempts: number;
  hintUsed: boolean;
  confidence?: Confidence;
  answer?: string;
  /** Spaced repetition: when this activity should come back. */
  dueAt?: string;
  intervalDays?: number;
  reviews?: number;
  updatedAt: string;
};
export type ToolPiece = {
  fields: Record<string, string>;
  checks: boolean[];
  updatedAt?: string;
};
export type QuizResult = {
  status: "correct" | "review";
  answer?: string;
  updatedAt: string;
};
export type RutaState = {
  version: 2;
  profile?: {
    area: string;
    areaCode: string;
    level: string;
    goal: string;
    minutes: string;
  };
  onboarded: boolean;
  results: Record<string, ActivityResult>;
  /** Checkpoint pieces 1-5, keyed by unit id (U1..U5). */
  toolPieces: Record<string, ToolPiece>;
  quizResults: Record<string, QuizResult>;
  practiceDays: string[];
  /** Where to resume: last task/activity opened. */
  resume?: { taskId: string; activityId: string };
  updatedAt?: string;
};

export const emptyRutaState: RutaState = {
  version: 2,
  onboarded: false,
  results: {},
  toolPieces: {},
  quizResults: {},
  practiceDays: [],
};
export const RUTA_STORAGE_KEY = "trama-ruta-v1";
export const RUTA_BACKUP_KEY = "trama-ruta-respaldo";

/** Only the absence of a key represents a fresh notebook. */
export function parseRutaState(raw: string | null): RutaState | null {
  if (raw === null) return emptyRutaState;
  if (!raw || raw.length > rutaByteLimit || new Blob([raw]).size > rutaByteLimit) return null;
  try {
    let data = JSON.parse(raw);
    if (data?.version === 1) {
      const { tool, ...old } = data;
      const legacy = legacyToolSchema.optional().parse(tool);
      data = { ...emptyRutaState, ...old, version: 2 };
      if (legacy?.updatedAt && !data.toolPieces.U1) {
        data.toolPieces.U1 = {
          fields: { type: legacy.type ?? "", "0": legacy.task ?? "",
            "1": legacy.modality ?? "", "2": legacy.chat ?? "", "3": legacy.humanReview ?? "" },
          checks: [], updatedAt: legacy.updatedAt,
        };
      }
    }
    const parsed = rutaStateSchema.safeParse(data);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/**
 * The same versioned JSON is stored per student in Supabase through
 * /api/ruta (server-verified token, revision-checked). Local storage
 * stays the offline source of truth; sync never blocks practice.
 */
export function serializeRutaState(state: RutaState) {
  return JSON.stringify(state);
}

/** Next spaced-repetition interval in days, from how the answer went. */
export function nextIntervalDays(
  previous: ActivityResult | undefined,
  status: "correct" | "review",
  meta: { attempts: number; hintUsed: boolean },
): number {
  if (status === "review") return 1;
  const struggled = meta.attempts > 1 || meta.hintUsed;
  if (!previous || previous.status === "review") return struggled ? 1 : 3;
  const base = previous.intervalDays ?? 3;
  return struggled ? Math.max(1, Math.round(base / 2)) : Math.min(21, base * 2 + 1);
}

export function dueDate(days: number, from = new Date()): string {
  const date = new Date(from);
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

export function isDue(result: ActivityResult, now = new Date()): boolean {
  if (result.status === "review") return true;
  if (!result.dueAt) return false;
  return new Date(result.dueAt).getTime() <= now.getTime();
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
  return matches
    .map((match, index) => {
      const start = (match.index ?? 0) + match[0].length;
      const end = matches[index + 1]?.index ?? prompt.length;
      const text = prompt
        .slice(start, end)
        .replace(/[;.]\s*$/, "")
        .replace(/\s*Opciones:\s*$/i, "")
        .trim();
      return { key: match[1].toLowerCase(), text };
    })
    .filter((item) => item.text.length > 0);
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

/** Check complete words from the authored criterion, preserving literal bank entries. */
export function correctFills(activity: RutaActivity, values: string[]): boolean {
  const answers = values.map(normalize);
  const criterion = activity.criterion.replace(/\.\s*$/, "")
    .replace(/\s*\((?:nota|distractor):[^)]*\)$/i, "");
  if (activity.id === "T3.1-A10") {
    // The first two blanks describe what to include; the last two describe what to omit.
    return answers.length === 4 && new Set(answers.slice(0, 2)).size === 2 &&
      answers.slice(0, 2).every(a => ["relevante", "vigente"].includes(a)) &&
      [["irrelevantes", "ruido"], ["sensibles", "privados"]].every(group =>
        answers.slice(2).some(a => group.includes(a)));
  }
  const checklist = criterion.includes("[ ]");
  const groups = checklist
    ? parseChecklist(criterion).map(item => item.replace(/^[^:]+:\s*/, ""))
    : criterion.split(/\s+\/\s+/);
  if (parseBank(activity.prompt).length)
    return groups.length === answers.length && groups.every((word, i) => normalize(word) === answers[i]);
  const alternatives = (group: string) => group.split(/[()/]|\bo\s+/)
    .map(normalize).filter(Boolean);
  if (answers.length === 1) return groups.flatMap(alternatives).includes(answers[0]);
  return groups.length === answers.length && groups.every((group, i) => alternatives(group).includes(answers[i]));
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
  const compact = [
    ...criterion.matchAll(
      /([a-d1-9])\s*[-–]\s*([A-Za-zÁÉÍÓÚáéíóúñ ]+?)(?=,\s*[a-d1-9]\s*[-–]|\.|$)/gi,
    ),
  ];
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
    const keys = [...segment.slice(colon + 1).matchAll(/\(([a-d1-9])\)/gi)].map(
      (m) => m[1].toLowerCase(),
    );
    for (const key of keys) result[key] = label;
  }
  return result;
}

/** Numbered parts of a checkpoint prompt: "(1) ...; (2) ..." as field labels. */
export function checkpointFields(prompt: string): string[] {
  const matches = [...prompt.matchAll(/\((\d)\)\s*/g)];
  if (matches.length < 2) return [prompt];
  return matches.map((match, index) => {
    const start = (match.index ?? 0) + match[0].length;
    const end = matches[index + 1]?.index ?? prompt.length;
    return prompt
      .slice(start, end)
      .replace(/[;.]\s*$/, "")
      .trim();
  });
}

export function masteryLabel(done: number, total: number) {
  if (total === 0 || done === 0) return "Por empezar";
  if (done < total) return "En camino";
  return "Lo tengo";
}

export type ActivityKind =
  | "choice"
  | "classify"
  | "match"
  | "order"
  | "complete"
  | "detect"
  | "open";

/** How an activity is rendered. Falls back to open production, never drops content. */
export function activityKind(activity: RutaActivity): ActivityKind {
  const family = normalize(activity.family);
  if (parseLetterOptions(activity.prompt).length >= 2 && expectedLetter(activity.criterion))
    return "choice";
  if (family.includes("emparejar")) {
    const left = parseItems(activity.prompt.split(/Opciones:/i)[0]);
    const right = parseMatchOptions(activity.prompt);
    if (left.length >= 2 && right.length >= 2 && Object.keys(expectedPairs(activity.criterion)).length >= left.length)
      return "match";
    return "open";
  }
  if (family.includes("ordenar") || expectedOrder(activity.criterion).length >= 2) {
    const items = parseItems(activity.prompt);
    if (items.length >= 2 && expectedOrder(activity.criterion).length >= items.length)
      return "order";
    if (family.includes("ordenar")) return "open";
  }
  if (family.includes("completar")) return "complete";
  if (family.includes("clasificar")) {
    const items = parseItems(activity.prompt);
    const expected = expectedClassification(activity.criterion, items.map((i) => i.key));
    if (items.length >= 2 && Object.keys(expected).length >= 1) return "classify";
    return "open";
  }
  if (family.includes("detectar")) {
    const items = parseItems(activity.prompt);
    const keys = [...activity.criterion.matchAll(/\(([a-d])\)/gi)].map((m) => m[1].toLowerCase());
    if (items.length >= 2 && keys.length >= 1) return "detect";
  }
  return "open";
}
