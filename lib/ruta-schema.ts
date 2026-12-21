import { z } from "zod";

export const rutaByteLimit = 4 * 1024 * 1024;
const taskId = z.string().regex(/^T[1-5]\.[1-5]$/);
const activityId = z.string().regex(/^T[1-5]\.[1-5]-A(0[1-9]|10)$/);
const unitId = z.string().regex(/^U[1-5]$/);
const dateTime = z.iso.datetime({ offset: true });
const result = z.strictObject({
  status: z.enum(["correct", "review"]),
  answer: z.string().max(4000).optional(),
  updatedAt: dateTime,
});
const field = z.string().max(4000);
const piece = z.strictObject({
  fields: z.record(z.string().regex(/^(type|[0-9])$/), field),
  checks: z.array(z.boolean()).max(20),
  updatedAt: dateTime.optional(),
});
export const rutaStateSchema = z.strictObject({
  version: z.literal(2),
  onboarded: z.boolean(),
  profile: z.strictObject({
    area: z.string().max(120), areaCode: z.enum(["V", "O", "N", "E", "G"]),
    level: z.string().max(120), goal: z.string().max(120), minutes: z.string().max(120),
  }).optional(),
  results: z.record(activityId, result.extend({
    attempts: z.int().nonnegative(), hintUsed: z.boolean(),
    confidence: z.enum(["low", "mid", "high"]).optional(),
    dueAt: dateTime.optional(), intervalDays: z.int().min(0).max(365).optional(),
    reviews: z.int().nonnegative().optional(),
  })),
  toolPieces: z.record(unitId, piece),
  quizResults: z.record(z.string().regex(/^U[1-5]-Q(0[1-9]|10)$/), result),
  practiceDays: z.array(z.iso.date()).refine(days => new Set(days).size === days.length),
  resume: z.strictObject({ taskId, activityId }).refine(
    value => value.activityId.startsWith(value.taskId + "-"),
  ).optional(),
  updatedAt: dateTime.optional(),
});

export const legacyToolSchema = z.strictObject({
  type: field.optional(), task: field.optional(), modality: field.optional(),
  chat: field.optional(), humanReview: field.optional(), updatedAt: dateTime.optional(),
});
