"use server";

import {
  buyMarketItem,
  createMarketItem,
  deleteMarketItem,
  updateMarketItem,
} from "../services/market";
import type { CreateMarketItemInput, UpdateMarketItemInput } from "../services/schemas";
import { runAction } from "./result";

export async function createMarketItemAction(input: CreateMarketItemInput) {
  return runAction((ctx) => createMarketItem(ctx, input));
}

export async function updateMarketItemAction(id: string, input: UpdateMarketItemInput) {
  return runAction((ctx) => updateMarketItem(ctx, id, input));
}

export async function deleteMarketItemAction(id: string) {
  return runAction((ctx) => deleteMarketItem(ctx, id));
}

/** `INSUFFICIENT_GOLD`, `ALREADY_CLAIMED`. The result is the first place the discount code is sent. */
export async function buyMarketItemAction(id: string) {
  return runAction((ctx) => buyMarketItem(ctx, id));
}
