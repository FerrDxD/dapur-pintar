import { z } from "zod";
import { SHOPPING_SOURCES, UNITS } from "../constants/pantry";

const decimal = z.number().nonnegative().max(99_999_999.99);

export const ShoppingItemSchema = z.object({
  id: z.uuid(),
  householdId: z.uuid(),
  itemName: z.string().min(1).max(100),
  quantity: z.coerce.number().nonnegative(),
  unit: z.enum(UNITS),
  isChecked: z.boolean(),
  source: z.enum(SHOPPING_SOURCES),
  createdAt: z.string(),
});

export const ShoppingItemInputSchema = z.object({
  itemName: z.string().trim().min(1, "Nama item wajib diisi").max(100),
  quantity: decimal.default(1),
  unit: z.enum(UNITS).default("pcs"),
});

export const ShoppingItemUpdateSchema = z.object({
  itemName: z.string().trim().min(1).max(100).optional(),
  quantity: decimal.optional(),
  unit: z.enum(UNITS).optional(),
  isChecked: z.boolean().optional(),
});

export type ShoppingItem = z.infer<typeof ShoppingItemSchema>;
export type ShoppingItemInput = z.infer<typeof ShoppingItemInputSchema>;
export type ShoppingItemUpdate = z.infer<typeof ShoppingItemUpdateSchema>;
