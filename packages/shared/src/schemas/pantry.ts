import { z } from "zod";
import {
  PANTRY_CATEGORIES,
  STORAGE_LOCATIONS,
  UNITS,
} from "../constants/pantry";

/** Upper bound matches PostgreSQL `DECIMAL(10, 2)`. */
const decimal = z.number().nonnegative().max(99_999_999.99);

export const PantryItemSchema = z.object({
  id: z.uuid(),
  householdId: z.uuid(),
  ingredientId: z.uuid().nullable(),
  name: z.string().min(1).max(100),
  category: z.enum(PANTRY_CATEGORIES),
  storageLocation: z.enum(STORAGE_LOCATIONS),
  quantity: z.coerce.number().nonnegative(),
  unit: z.enum(UNITS),
  minThreshold: z.coerce.number().nonnegative(),
  expiryDate: z.iso.date().nullable(),
  updatedAt: z.string(),
});

export const PantryItemInputSchema = z.object({
  ingredientId: z.uuid().optional(),
  name: z.string().trim().min(1, "Nama bahan wajib diisi").max(100),
  category: z.enum(PANTRY_CATEGORIES),
  storageLocation: z.enum(STORAGE_LOCATIONS),
  quantity: decimal,
  unit: z.enum(UNITS),
  minThreshold: decimal.default(0),
  expiryDate: z.iso.date().nullable().optional(),
});

export const PantryItemUpdateSchema = PantryItemInputSchema.partial();

/** Quick stepper `+` / `-`: a signed delta applied to the current quantity. */
export const PantryItemAdjustSchema = z.object({
  delta: z
    .number()
    .min(-99_999_999.99)
    .max(99_999_999.99)
    .refine((value) => value !== 0, { message: "Delta tidak boleh 0" }),
});

export type PantryItem = z.infer<typeof PantryItemSchema>;
export type PantryItemInput = z.infer<typeof PantryItemInputSchema>;
export type PantryItemUpdate = z.infer<typeof PantryItemUpdateSchema>;
export type PantryItemAdjust = z.infer<typeof PantryItemAdjustSchema>;
