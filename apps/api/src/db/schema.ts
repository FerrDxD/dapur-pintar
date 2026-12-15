import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import type {
  PantryCategory,
  RecipeDifficulty,
  ShoppingSource,
  StorageLocation,
  Unit,
} from "@dapur-pintar/shared";

// ---------------------------------------------------------------------------
// Auth tables (Better-Auth core schema, plural naming)
// ---------------------------------------------------------------------------

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (table) => [index("sessions_user_id_idx").on(table.userId)],
);

export const accounts = pgTable(
  "accounts",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("accounts_user_id_idx").on(table.userId)],
);

export const verifications = pgTable(
  "verifications",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("verifications_identifier_idx").on(table.identifier)],
);

// ---------------------------------------------------------------------------
// Household (multi-tenant boundary)
// ---------------------------------------------------------------------------

export const households = pgTable("households", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  inviteCode: text("invite_code").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const householdMembers = pgTable(
  "household_members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    householdId: uuid("household_id")
      .notNull()
      .references(() => households.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: text("role").$type<"OWNER" | "MEMBER">().notNull().default("OWNER"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("household_members_user_id_idx").on(table.userId),
    // The auth middleware resolves householdId by userId on every request.
    index("household_members_user_household_idx").on(table.userId, table.householdId),
  ],
);

// ---------------------------------------------------------------------------
// Ingredients master
// ---------------------------------------------------------------------------

export const ingredientsMaster = pgTable("ingredients_master", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  category: text("category").$type<PantryCategory>().notNull(),
  baseUnit: text("base_unit").$type<Unit>().notNull(),
});

// ---------------------------------------------------------------------------
// Pantry inventory
// ---------------------------------------------------------------------------

export const pantryItems = pgTable(
  "pantry_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    householdId: uuid("household_id")
      .notNull()
      .references(() => households.id, { onDelete: "cascade" }),
    ingredientId: uuid("ingredient_id").references(() => ingredientsMaster.id, {
      onDelete: "set null",
    }),
    customName: text("custom_name").notNull(),
    category: text("category").$type<PantryCategory>().notNull(),
    storageLocation: text("storage_location")
      .$type<StorageLocation>()
      .notNull(),
    quantity: numeric("quantity", { precision: 10, scale: 2 })
      .notNull()
      .default("0"),
    unit: text("unit").$type<Unit>().notNull(),
    minThreshold: numeric("min_threshold", { precision: 10, scale: 2 })
      .notNull()
      .default("0"),
    expiryDate: date("expiry_date"),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("pantry_items_household_id_idx").on(table.householdId)],
);

// ---------------------------------------------------------------------------
// Recipes
// ---------------------------------------------------------------------------

export const recipes = pgTable("recipes", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  prepTimeMins: integer("prep_time_mins").notNull(),
  difficulty: text("difficulty")
    .$type<RecipeDifficulty>()
    .notNull()
    .default("EASY"),
  steps: jsonb("steps").$type<string[]>().notNull(),
  imageUrl: text("image_url"),
});

export const recipeIngredients = pgTable(
  "recipe_ingredients",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    recipeId: uuid("recipe_id")
      .notNull()
      .references(() => recipes.id, { onDelete: "cascade" }),
    ingredientId: uuid("ingredient_id")
      .notNull()
      .references(() => ingredientsMaster.id, { onDelete: "cascade" }),
    requiredQty: numeric("required_qty", { precision: 10, scale: 2 }).notNull(),
    unit: text("unit").$type<Unit>().notNull(),
    isOptional: boolean("is_optional").notNull().default(false),
  },
  (table) => [
    index("recipe_ingredients_recipe_id_idx").on(table.recipeId),
    index("recipe_ingredients_ingredient_id_idx").on(table.ingredientId),
  ],
);

// ---------------------------------------------------------------------------
// Cooking logs
// ---------------------------------------------------------------------------

export const cookingLogs = pgTable(
  "cooking_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    householdId: uuid("household_id")
      .notNull()
      .references(() => households.id, { onDelete: "cascade" }),
    recipeId: uuid("recipe_id")
      .notNull()
      .references(() => recipes.id, { onDelete: "cascade" }),
    cookedBy: uuid("cooked_by").references(() => users.id, {
      onDelete: "set null",
    }),
    cookedAt: timestamp("cooked_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("cooking_logs_household_id_idx").on(table.householdId)],
);

// ---------------------------------------------------------------------------
// Shopping list
// ---------------------------------------------------------------------------

export const shoppingItems = pgTable(
  "shopping_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    householdId: uuid("household_id")
      .notNull()
      .references(() => households.id, { onDelete: "cascade" }),
    itemName: text("item_name").notNull(),
    quantity: numeric("quantity", { precision: 10, scale: 2 })
      .notNull()
      .default("1"),
    unit: text("unit").$type<Unit>().notNull().default("pcs"),
    isChecked: boolean("is_checked").notNull().default(false),
    source: text("source").$type<ShoppingSource>().notNull().default("MANUAL"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("shopping_items_household_id_idx").on(table.householdId),
    // Serves the "only unchecked items" queries used by low-stock sync.
    index("shopping_items_household_id_is_checked_idx").on(
      table.householdId,
      table.isChecked,
    ),
  ],
);

// ---------------------------------------------------------------------------
// Relations
// ---------------------------------------------------------------------------

export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  accounts: many(accounts),
  householdMembers: many(householdMembers),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, { fields: [accounts.userId], references: [users.id] }),
}));

export const householdsRelations = relations(households, ({ many }) => ({
  members: many(householdMembers),
  pantryItems: many(pantryItems),
  shoppingItems: many(shoppingItems),
  cookingLogs: many(cookingLogs),
}));

export const householdMembersRelations = relations(
  householdMembers,
  ({ one }) => ({
    household: one(households, {
      fields: [householdMembers.householdId],
      references: [households.id],
    }),
    user: one(users, {
      fields: [householdMembers.userId],
      references: [users.id],
    }),
  }),
);

export const ingredientsMasterRelations = relations(
  ingredientsMaster,
  ({ many }) => ({
    pantryItems: many(pantryItems),
    recipeIngredients: many(recipeIngredients),
  }),
);

export const pantryItemsRelations = relations(pantryItems, ({ one }) => ({
  household: one(households, {
    fields: [pantryItems.householdId],
    references: [households.id],
  }),
  ingredient: one(ingredientsMaster, {
    fields: [pantryItems.ingredientId],
    references: [ingredientsMaster.id],
  }),
}));

export const recipesRelations = relations(recipes, ({ many }) => ({
  ingredients: many(recipeIngredients),
  cookingLogs: many(cookingLogs),
}));

export const recipeIngredientsRelations = relations(
  recipeIngredients,
  ({ one }) => ({
    recipe: one(recipes, {
      fields: [recipeIngredients.recipeId],
      references: [recipes.id],
    }),
    ingredient: one(ingredientsMaster, {
      fields: [recipeIngredients.ingredientId],
      references: [ingredientsMaster.id],
    }),
  }),
);

export const cookingLogsRelations = relations(cookingLogs, ({ one }) => ({
  household: one(households, {
    fields: [cookingLogs.householdId],
    references: [households.id],
  }),
  recipe: one(recipes, {
    fields: [cookingLogs.recipeId],
    references: [recipes.id],
  }),
  cook: one(users, {
    fields: [cookingLogs.cookedBy],
    references: [users.id],
  }),
}));

export const shoppingItemsRelations = relations(shoppingItems, ({ one }) => ({
  household: one(households, {
    fields: [shoppingItems.householdId],
    references: [households.id],
  }),
}));
