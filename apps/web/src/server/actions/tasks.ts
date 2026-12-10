"use server";

import {
  completeTask,
  createSubTask,
  createTask,
  deleteSubTask,
  deleteTask,
  reopenTask,
  reorderSubTasks,
  setTaskStage,
  toggleSubTask,
  updateSubTask,
  updateTask,
} from "../services/tasks";
import type {
  CreateSubTaskInput,
  CreateTaskInput,
  ReopenInput,
  ReorderSubTasksInput,
  TaskStageChangeInput,
  ToggleSubTaskInput,
  UpdateSubTaskInput,
  UpdateTaskInput,
} from "../services/schemas";
import { runAction } from "./result";

export async function createTaskAction(input: CreateTaskInput) {
  return runAction((ctx) => createTask(ctx, input));
}

export async function updateTaskAction(id: string, input: UpdateTaskInput) {
  return runAction((ctx) => updateTask(ctx, id, input));
}

export async function deleteTaskAction(id: string) {
  return runAction((ctx) => deleteTask(ctx, id));
}

/** Any stage; `COMPLETED` pays the reward, leaving `COMPLETED` reverses it. */
export async function setTaskStageAction(input: TaskStageChangeInput) {
  return runAction((ctx) => setTaskStage(ctx, input));
}

export async function completeTaskAction(id: string) {
  return runAction((ctx) => completeTask(ctx, id));
}

/** Reverses the completion and moves the task to `stage` (default `ADVANCING`). */
export async function reopenTaskAction(input: ReopenInput) {
  return runAction((ctx) => reopenTask(ctx, input));
}

export async function createSubTaskAction(input: CreateSubTaskInput) {
  return runAction((ctx) => createSubTask(ctx, input));
}

export async function updateSubTaskAction(id: string, input: UpdateSubTaskInput) {
  return runAction((ctx) => updateSubTask(ctx, id, input));
}

/** Flips the item, or sets it to `done` when given. */
export async function toggleSubTaskAction(input: ToggleSubTaskInput) {
  return runAction((ctx) => toggleSubTask(ctx, input));
}

export async function deleteSubTaskAction(id: string) {
  return runAction((ctx) => deleteSubTask(ctx, id));
}

export async function reorderSubTasksAction(input: ReorderSubTasksInput) {
  return runAction((ctx) => reorderSubTasks(ctx, input));
}
