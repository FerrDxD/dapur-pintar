CREATE INDEX "household_members_user_household_idx" ON "household_members" USING btree ("user_id","household_id");--> statement-breakpoint
CREATE INDEX "recipe_ingredients_ingredient_id_idx" ON "recipe_ingredients" USING btree ("ingredient_id");--> statement-breakpoint
CREATE INDEX "shopping_items_household_id_is_checked_idx" ON "shopping_items" USING btree ("household_id","is_checked");