import { createRootRoute, createRoute, createRouter } from "@tanstack/react-router";
import { lazyRouteComponent } from "@tanstack/react-router";
import { RootLayout } from "./routes/root";

const rootRoute = createRootRoute({ component: RootLayout });

// Route-level code splitting: each page becomes its own chunk, so the browser
// only downloads the JS of the page the user actually opens.
const pantry = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: lazyRouteComponent(() => import("./routes/pantry"), "PantryPage"),
});

const recipes = createRoute({
  getParentRoute: () => rootRoute,
  path: "/resep",
  component: lazyRouteComponent(() => import("./routes/recipes"), "RecipesPage"),
});

const shopping = createRoute({
  getParentRoute: () => rootRoute,
  path: "/belanja",
  component: lazyRouteComponent(() => import("./routes/shopping"), "ShoppingPage"),
});

const routeTree = rootRoute.addChildren([pantry, recipes, shopping]);

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  // Cross-fade + 8px rise on route change, styled in styles.css. Browsers
  // without the View Transition API ignore this and fall back to a plain
  // swap plus the mount fade in `.route-enter`.
  defaultViewTransition: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}