import { DEFAULT_CONFIG } from "@gamified-life/engine";
import { z } from "zod";
import { ServiceError, type FieldErrors } from "./errors";
import { ERROR_MESSAGES } from "./messages";

/**
 * Input schemas of the services. Services validate their own input (so a bad call fails the same
 * way from an action, a test or a script) and raise `VALIDATION` with the failing fields.
 * No `.default()` here: the same fields are reused for partial updates, where a default would
 * silently overwrite the stored value. Services apply defaults when they create a row.
 */

const MAX_AMOUNT = DEFAULT_CONFIG.defaults.maxBaseValue;
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

export const idSchema = z.string().trim().min(1).max(64);
const colorSchema = z.string().regex(HEX_COLOR, "Expected a color like #6366f1");
const nameSchema = z.string().trim().min(1).max(60);
/** Base amounts (EXP, Gold) are integers from 0 to 100,000 (spec §5). */
const amountSchema = z.number().int().min(0).max(MAX_AMOUNT);
const difficultySchema = z.enum(["EASY", "NORMAL", "HARD", "GOD_MODE"]);

export function parseInput<S extends z.ZodType>(schema: S, input: unknown): z.output<S> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const fieldErrors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join(".") || "_";
    (fieldErrors[key] ??= []).push(issue.message);
  }
  throw new ServiceError("VALIDATION", ERROR_MESSAGES.VALIDATION, fieldErrors);
}

function atLeastOneField<T extends z.ZodRawShape>(shape: T) {
  return z
    .strictObject(shape)
    .refine((value) => Object.values(value).some((v) => v !== undefined), "Nothing to update");
}

// ---------------------------------------------------------------- Player

export const updateAvatarSchema = atLeastOneField({
  name: nameSchema.optional(),
  primaryColor: colorSchema.optional(),
  secondaryColor: colorSchema.optional(),
  loginExp: amountSchema.optional(),
  baseGold: amountSchema.optional(),
});
export type UpdateAvatarInput = z.input<typeof updateAvatarSchema>;

// ---------------------------------------------------------------- Life Areas

const areaFields = {
  name: nameSchema,
  purpose: z.string().trim().max(500),
  barColor: colorSchema,
  icon: z.string().trim().max(32),
};
export const createAreaSchema = z.strictObject({
  ...areaFields,
  purpose: areaFields.purpose.optional(),
  barColor: areaFields.barColor.optional(),
  icon: areaFields.icon.optional(),
});
export type CreateAreaInput = z.input<typeof createAreaSchema>;

export const updateAreaSchema = atLeastOneField({
  name: areaFields.name.optional(),
  purpose: areaFields.purpose.optional(),
  barColor: areaFields.barColor.optional(),
  icon: areaFields.icon.optional(),
});
export type UpdateAreaInput = z.input<typeof updateAreaSchema>;

export const archiveSchema = z.strictObject({ id: idSchema, archived: z.boolean() });
export type ArchiveInput = z.input<typeof archiveSchema>;

export const reorderAreasSchema = z
  .array(idSchema)
  .max(200)
  .refine((ids) => new Set(ids).size === ids.length, "Duplicate ids");

export const manualExpSchema = z.strictObject({
  id: idSchema,
  manualExp: z.number().int().min(0).max(10_000_000),
});
export type ManualExpInput = z.input<typeof manualExpSchema>;

// ---------------------------------------------------------------- Habits

const habitFields = {
  name: nameSchema,
  lifeAreaId: idSchema.nullable(),
  difficulty: difficultySchema,
  habitExp: amountSchema,
  habitGold: amountSchema,
  repeatable: z.boolean(),
  color: colorSchema,
};
export const createHabitSchema = z.strictObject({
  name: habitFields.name,
  lifeAreaId: habitFields.lifeAreaId.optional(),
  difficulty: habitFields.difficulty.optional(),
  habitExp: habitFields.habitExp.optional(),
  habitGold: habitFields.habitGold.optional(),
  repeatable: habitFields.repeatable.optional(),
  color: habitFields.color.optional(),
});
export type CreateHabitInput = z.input<typeof createHabitSchema>;

export const updateHabitSchema = atLeastOneField({
  name: habitFields.name.optional(),
  lifeAreaId: habitFields.lifeAreaId.optional(),
  difficulty: habitFields.difficulty.optional(),
  habitExp: habitFields.habitExp.optional(),
  habitGold: habitFields.habitGold.optional(),
  repeatable: habitFields.repeatable.optional(),
  color: habitFields.color.optional(),
});
export type UpdateHabitInput = z.input<typeof updateHabitSchema>;

// ---------------------------------------------------------------- Notifications

export const listNotificationsSchema = z
  .strictObject({
    limit: z.number().int().min(1).max(100).optional(),
    cursor: idSchema.optional(),
    unreadOnly: z.boolean().optional(),
  })
  .default({});
export type ListNotificationsInput = z.input<typeof listNotificationsSchema>;
