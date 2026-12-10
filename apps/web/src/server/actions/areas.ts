"use server";

import {
  createArea,
  deleteArea,
  reorderAreas,
  setAreaArchived,
  setAreaManualExp,
  updateArea,
} from "../services/areas";
import type {
  ArchiveInput,
  CreateAreaInput,
  ManualExpInput,
  UpdateAreaInput,
} from "../services/schemas";
import { runAction } from "./result";

export async function createAreaAction(input: CreateAreaInput) {
  return runAction((ctx) => createArea(ctx, input));
}

export async function updateAreaAction(id: string, input: UpdateAreaInput) {
  return runAction((ctx) => updateArea(ctx, id, input));
}

export async function archiveAreaAction(input: ArchiveInput) {
  return runAction((ctx) => setAreaArchived(ctx, input));
}

export async function deleteAreaAction(id: string) {
  return runAction((ctx) => deleteArea(ctx, id));
}

export async function reorderAreasAction(ids: string[]) {
  return runAction((ctx) => reorderAreas(ctx, ids));
}

/** Sets the Manual EXP of an area; the difference becomes an `ADJUSTMENT` ledger row. */
export async function setAreaManualExpAction(input: ManualExpInput) {
  return runAction((ctx) => setAreaManualExp(ctx, input));
}
