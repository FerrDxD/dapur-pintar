import { createRootRoute, createRoute, createRouter } from "@tanstack/react-router";
import { RootLayout } from "./routes/root";
import { PantryPage } from "./routes/pantry";
import { RecipesPage } from "./routes/recipes";
import { ShoppingPage } from "./routes/shopping";

const rootRoute = createRootRoute({ component: RootLayout });

const pantryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: PantryPage,
});

const recipesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/resep",
  component: RecipesPage,
});

const shoppingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/belanja",
  component: ShoppingPage,
});

const routeTree = rootRoute.addChildren([pantryRoute, recipesRoute, shoppingRoute]);

export const router = createRouter({ routeTree, defaultPreload: "intent" });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
