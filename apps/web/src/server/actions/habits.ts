"use server";

import {
  createHabit,
  deleteHabit,
  executeHabit,
  setHabitArchived,
  undoHabit,
  updateHabit,
} from "../services/habits";
import type { ArchiveInput, CreateHabitInput, UpdateHabitInput } from "../services/schemas";
import { runAction } from "./result";

export async function createHabitAction(input: CreateHabitInput) {
  return runAction((ctx) => createHabit(ctx, input));
}

export async function updateHabitAction(id: string, input: UpdateHabitInput) {
  return runAction((ctx) => updateHabit(ctx, id, input));
}

export async function archiveHabitAction(input: ArchiveInput) {
  return runAction((ctx) => setHabitArchived(ctx, input));
}

export async function deleteHabitAction(id: string) {
  return runAction((ctx) => deleteHabit(ctx, id));
}

export async function executeHabitAction(id: string) {
  return runAction((ctx) => executeHabit(ctx, id));
}

/** Undoes the latest execution of today. */
export async function undoHabitAction(id: string) {
  return runAction((ctx) => undoHabit(ctx, id));
}
