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

// ---------------------------------------------------------------- Links, tasks, quests, skills

const MAX_PRICE = 1_000_000;
const priceSchema = z.number().int().min(0).max(MAX_PRICE);
const titleSchema = z.string().trim().min(1).max(200);
const longTextSchema = z.string().trim().max(5000);
const GAME_DAY = /^\d{4}-\d{2}-\d{2}$/;

/** A due date or deadline: `YYYY-MM-DD` (stored as that day at 00:00 UTC) or a full ISO 8601 instant. */
const dateSchema = z
  .union([z.iso.date(), z.iso.datetime({ offset: true })])
  .transform((value) => new Date(value));

const taskDifficultySchema = z.enum(["EASY", "MEDIUM", "HARD", "FOCUS"]);
const taskCreateStageSchema = z.enum(["CAPTURE", "PENDING", "ADVANCING"]);
export const taskStageSchema = z.enum(["CAPTURE", "PENDING", "ADVANCING", "COMPLETED"]);
const goalCreateStageSchema = z.enum(["CAPTURE", "QUEUED", "ADVANCING"]);
export const goalStageSchema = z.enum(["CAPTURE", "QUEUED", "ADVANCING", "COMPLETED"]);
/** Where a reopened task, quest or skill goes (never COMPLETED). */
export const reopenStageSchema = z.enum(["CAPTURE", "QUEUED", "PENDING", "ADVANCING"]);

const taskFields = {
  title: titleSchema,
  notes: longTextSchema,
  difficulty: taskDifficultySchema,
  taskExp: amountSchema,
  due: dateSchema.nullable(),
  lifeAreaId: idSchema.nullable(),
  questId: idSchema.nullable(),
  skillId: idSchema.nullable(),
  customRewardId: idSchema.nullable(),
};
export const createTaskSchema = z.strictObject({
  title: taskFields.title,
  notes: taskFields.notes.optional(),
  difficulty: taskFields.difficulty.optional(),
  taskExp: taskFields.taskExp.optional(),
  stage: taskCreateStageSchema.optional(),
  due: taskFields.due.optional(),
  lifeAreaId: taskFields.lifeAreaId.optional(),
  questId: taskFields.questId.optional(),
  skillId: taskFields.skillId.optional(),
  customRewardId: taskFields.customRewardId.optional(),
  subTasks: z.array(titleSchema).max(50).optional(),
});
export type CreateTaskInput = z.input<typeof createTaskSchema>;

export const updateTaskSchema = atLeastOneField({
  title: taskFields.title.optional(),
  notes: taskFields.notes.optional(),
  difficulty: taskFields.difficulty.optional(),
  taskExp: taskFields.taskExp.optional(),
  due: taskFields.due.optional(),
  lifeAreaId: taskFields.lifeAreaId.optional(),
  questId: taskFields.questId.optional(),
  skillId: taskFields.skillId.optional(),
  customRewardId: taskFields.customRewardId.optional(),
});
export type UpdateTaskInput = z.input<typeof updateTaskSchema>;

export const listTasksSchema = z
  .strictObject({
    stage: z.union([taskStageSchema, z.array(taskStageSchema).min(1).max(4)]).optional(),
    lifeAreaId: idSchema.optional(),
    questId: idSchema.optional(),
    skillId: idSchema.optional(),
    customRewardId: idSchema.optional(),
  })
  .default({});
export type ListTasksInput = z.input<typeof listTasksSchema>;

export const taskStageChangeSchema = z.strictObject({ id: idSchema, stage: taskStageSchema });
export type TaskStageChangeInput = z.input<typeof taskStageChangeSchema>;

export const reopenSchema = z.strictObject({ id: idSchema, stage: reopenStageSchema.optional() });
export type ReopenInput = z.input<typeof reopenSchema>;

export const goalStageChangeSchema = z.strictObject({ id: idSchema, stage: goalStageSchema });
export type GoalStageChangeInput = z.input<typeof goalStageChangeSchema>;

export const createSubTaskSchema = z.strictObject({ taskId: idSchema, title: titleSchema });
export type CreateSubTaskInput = z.input<typeof createSubTaskSchema>;
export const updateSubTaskSchema = z.strictObject({ title: titleSchema });
export type UpdateSubTaskInput = z.input<typeof updateSubTaskSchema>;
export const toggleSubTaskSchema = z.strictObject({ id: idSchema, done: z.boolean().optional() });
export type ToggleSubTaskInput = z.input<typeof toggleSubTaskSchema>;
export const reorderSubTasksSchema = z.strictObject({
  taskId: idSchema,
  ids: z
    .array(idSchema)
    .max(200)
    .refine((ids) => new Set(ids).size === ids.length, "Duplicate ids"),
});
export type ReorderSubTasksInput = z.input<typeof reorderSubTasksSchema>;

const goalFields = {
  title: titleSchema,
  description: longTextSchema,
  deadline: dateSchema.nullable(),
  difficulty: difficultySchema,
  lifeAreaId: idSchema.nullable(),
};
const goalCreateShape = {
  title: goalFields.title,
  description: goalFields.description.optional(),
  deadline: goalFields.deadline.optional(),
  difficulty: goalFields.difficulty.optional(),
  stage: goalCreateStageSchema.optional(),
  lifeAreaId: goalFields.lifeAreaId.optional(),
};
const goalUpdateShape = {
  title: goalFields.title.optional(),
  description: goalFields.description.optional(),
  deadline: goalFields.deadline.optional(),
  difficulty: goalFields.difficulty.optional(),
  lifeAreaId: goalFields.lifeAreaId.optional(),
};
export const createQuestSchema = z.strictObject({
  ...goalCreateShape,
  questExp: amountSchema.optional(),
});
export type CreateQuestInput = z.input<typeof createQuestSchema>;
export const updateQuestSchema = atLeastOneField({
  ...goalUpdateShape,
  questExp: amountSchema.optional(),
});
export type UpdateQuestInput = z.input<typeof updateQuestSchema>;
export const createSkillSchema = z.strictObject({
  ...goalCreateShape,
  skillExp: amountSchema.optional(),
});
export type CreateSkillInput = z.input<typeof createSkillSchema>;
export const updateSkillSchema = atLeastOneField({
  ...goalUpdateShape,
  skillExp: amountSchema.optional(),
});
export type UpdateSkillInput = z.input<typeof updateSkillSchema>;

// ---------------------------------------------------------------- Marketplace and Custom Rewards

/** An empty string means "no code". */
const discountCodeSchema = z
  .string()
  .trim()
  .max(200)
  .transform((value) => (value === "" ? null : value))
  .nullable();
const descriptionSchema = z.string().trim().max(500);

export const createMarketItemSchema = z.strictObject({
  name: nameSchema,
  description: descriptionSchema.optional(),
  price: priceSchema,
  discountCode: discountCodeSchema.optional(),
  repeatable: z.boolean().optional(),
});
export type CreateMarketItemInput = z.input<typeof createMarketItemSchema>;
export const updateMarketItemSchema = atLeastOneField({
  name: nameSchema.optional(),
  description: descriptionSchema.optional(),
  price: priceSchema.optional(),
  discountCode: discountCodeSchema.optional(),
  repeatable: z.boolean().optional(),
});
export type UpdateMarketItemInput = z.input<typeof updateMarketItemSchema>;

export const createCustomRewardSchema = z.strictObject({
  name: nameSchema,
  description: descriptionSchema.optional(),
  price: priceSchema,
  repeatable: z.boolean().optional(),
  icon: z.string().trim().max(32).optional(),
});
export type CreateCustomRewardInput = z.input<typeof createCustomRewardSchema>;
export const updateCustomRewardSchema = atLeastOneField({
  name: nameSchema.optional(),
  description: descriptionSchema.optional(),
  price: priceSchema.optional(),
  repeatable: z.boolean().optional(),
  icon: z.string().trim().max(32).optional(),
});
export type UpdateCustomRewardInput = z.input<typeof updateCustomRewardSchema>;

// ---------------------------------------------------------------- Stats

export const createStatAttributeSchema = z.strictObject({
  name: nameSchema,
  description: z.string().trim().max(200).optional(),
  color: colorSchema.optional(),
});
export type CreateStatAttributeInput = z.input<typeof createStatAttributeSchema>;
export const updateStatAttributeSchema = atLeastOneField({
  name: nameSchema.optional(),
  description: z.string().trim().max(200).optional(),
  color: colorSchema.optional(),
});
export type UpdateStatAttributeInput = z.input<typeof updateStatAttributeSchema>;

// ---------------------------------------------------------------- Transactions history

const gameDaySchema = z
  .string()
  .regex(GAME_DAY, "Expected a day like 2026-12-09")
  .refine((day) => !Number.isNaN(Date.parse(`${day}T00:00:00Z`)), "Not a calendar day");

export const TRANSACTION_SOURCES = [
  "HABIT",
  "TASK",
  "QUEST",
  "SKILL",
  "LOGIN",
  "REWARD",
  "MARKET",
  "ADJUSTMENT",
] as const;

export const listTransactionsSchema = z
  .strictObject({
    limit: z.number().int().min(1).max(100).optional(),
    cursor: idSchema.optional(),
    source: z.enum(TRANSACTION_SOURCES).optional(),
    /** Id of the habit, task, quest, ... that caused the rows. */
    sourceId: idSchema.optional(),
    lifeAreaId: idSchema.optional(),
    direction: z.enum(["EARN", "SPEND"]).optional(),
    /** Game days, both ends included. */
    from: gameDaySchema.optional(),
    to: gameDaySchema.optional(),
  })
  .refine((v) => v.from === undefined || v.to === undefined || v.from <= v.to, {
    message: "`from` must not be after `to`",
    path: ["from"],
  })
  .default({});
export type ListTransactionsInput = z.input<typeof listTransactionsSchema>;

// ---------------------------------------------------------------- Settings

export const THEMES = ["dark", "light", "fantasy", "cyberpunk"] as const;
export const SCENE_MODES = ["auto", "on", "off"] as const;
export const REDUCED_MOTION_MODES = ["auto", "on", "off"] as const;
/** The four classic avatars the player can pick from (ADR 0003 D5). */
export const AVATAR_CHARACTERS = ["lena", "sana", "idris", "mael"] as const;
export type AvatarCharacter = (typeof AVATAR_CHARACTERS)[number];
/** `illustrated` = the painted avatars, `chibi` = 64 x 96 pixel sprites (ADR 0004 D1). */
export const AVATAR_STYLES = ["illustrated", "chibi"] as const;
export type AvatarStyle = (typeof AVATAR_STYLES)[number];

const percent = z.number().int().min(0).max(1000);
const statPointAmount = z.number().int().min(0).max(1000);
const curveOverrideSchema = z.strictObject({
  /** At least 1 with an exponent of at least 1, so that every level needs at least 1 EXP. */
  base: z.number().min(1).max(1000).optional(),
  exponent: z.number().min(1).max(3).optional(),
});
const streakOverrideSchema = z.strictObject({
  stepPct: z.number().int().min(0).max(100).optional(),
  maxSteps: z.number().int().min(0).max(100).optional(),
});

/**
 * Overrides of `DEFAULT_CONFIG` (spec §9), merged over it key by key. The ranks are not here: they
 * live in the `Rank` table. Every key is optional, an unknown key is refused.
 */
export const engineOverridesSchema = z.strictObject({
  playerCurve: curveOverrideSchema.optional(),
  areaCurve: curveOverrideSchema.optional(),
  actionDifficultyPct: z
    .strictObject({
      EASY: percent.optional(),
      NORMAL: percent.optional(),
      HARD: percent.optional(),
      GOD_MODE: percent.optional(),
    })
    .optional(),
  taskDifficultyPct: z
    .strictObject({
      EASY: percent.optional(),
      MEDIUM: percent.optional(),
      HARD: percent.optional(),
      FOCUS: percent.optional(),
    })
    .optional(),
  goldPerExpPct: percent.optional(),
  habitStreak: streakOverrideSchema.optional(),
  loginStreak: streakOverrideSchema.optional(),
  statPoints: z
    .strictObject({
      habitFirstOfDay: statPointAmount.optional(),
      task: z
        .strictObject({
          EASY: statPointAmount.optional(),
          MEDIUM: statPointAmount.optional(),
          HARD: statPointAmount.optional(),
          FOCUS: statPointAmount.optional(),
        })
        .optional(),
      quest: z
        .strictObject({
          EASY: statPointAmount.optional(),
          NORMAL: statPointAmount.optional(),
          HARD: statPointAmount.optional(),
          GOD_MODE: statPointAmount.optional(),
        })
        .optional(),
      skill: z
        .strictObject({
          EASY: statPointAmount.optional(),
          NORMAL: statPointAmount.optional(),
          HARD: statPointAmount.optional(),
          GOD_MODE: statPointAmount.optional(),
        })
        .optional(),
    })
    .optional(),
  statUpgrade: z
    .strictObject({
      baseCost: z.number().int().min(1).max(1000).optional(),
      levelsPerStep: z.number().int().min(1).max(100).optional(),
      /** The attribute level is stored as 0 to 100 (spec §10). */
      maxLevel: z.number().int().min(1).max(100).optional(),
    })
    .optional(),
  defaults: z
    .strictObject({
      habitExp: amountSchema.optional(),
      habitGold: amountSchema.optional(),
      taskExp: amountSchema.optional(),
      questExp: amountSchema.optional(),
      skillExp: amountSchema.optional(),
    })
    .optional(),
});
export type EngineOverrides = z.output<typeof engineOverridesSchema>;
export type EngineOverridesInput = z.input<typeof engineOverridesSchema>;

export const updateSettingsSchema = atLeastOneField({
  theme: z.enum(THEMES).optional(),
  sceneMode: z.enum(SCENE_MODES).optional(),
  reducedMotion: z.enum(REDUCED_MOTION_MODES).optional(),
  confirmStatUpgrade: z.boolean().optional(),
  /** Stored under the `avatar.character` setting key (ADR 0003 D5). */
  avatarCharacter: z.enum(AVATAR_CHARACTERS).optional(),
  /** Stored under the `avatar.style` setting key (ADR 0004 D1). */
  avatarStyle: z.enum(AVATAR_STYLES).optional(),
  /** The complete set of overrides (it replaces the previous one); `null` or `{}` resets to the defaults. */
  engineOverrides: engineOverridesSchema.nullable().optional(),
});
export type UpdateSettingsInput = z.input<typeof updateSettingsSchema>;

export const updateRanksSchema = z
  .array(
    z.strictObject({
      tier: z.number().int().min(1).max(50),
      name: z.string().trim().min(1).max(40),
      minLevel: z.number().int().min(1).max(10_000),
    }),
  )
  .max(50);
export type UpdateRanksInput = z.input<typeof updateRanksSchema>;
