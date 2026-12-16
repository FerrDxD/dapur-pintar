import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ChefHat,
  Clock,
  LogOut,
  Package,
  ShoppingCart,
  type LucideIcon,
} from "lucide-react";
import { AuthScreen } from "../components/auth/AuthScreen";
import { Toaster } from "../components/ui/Toaster";
import { useSession, type SessionData } from "../hooks/use-session";
import { usePantry } from "../hooks/use-pantry";
import { useRecipes } from "../hooks/use-recipes";
import { useShopping } from "../hooks/use-shopping";
import { authClient } from "../lib/auth-client";
import { cn, expiryStatus } from "../lib/utils";

export function RootLayout() {
  const session = useSession();

  // Paint the app frame immediately (header, tabs, skeleton stats) instead of a
  // bare spinner; Largest Contentful Paint no longer waits for API data.
  if (session.isPending) {
    return <AppFrame displayName={null}>{<BootSkeleton />}</AppFrame>;
  }

  if (session.isError) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-3 px-4 text-center">
        <p className="text-sm text-ink-2">Gagal menghubungi server.</p>
        <button
          type="button"
          onClick={() => void session.refetch()}
          className="lift press rounded-xl border border-accent-hover bg-accent px-4 py-2 text-sm font-semibold text-paper-raised"
        >
          Coba lagi
        </button>
      </main>
    );
  }

  if (!session.data) {
    return <AuthScreen />;
  }

  return <AppShell session={session.data} />;
}

const TABS = [
  { to: "/", label: "Stok Dapur", icon: Package },
  { to: "/resep", label: "Ide Masakan", icon: ChefHat },
  { to: "/belanja", label: "Belanja", icon: ShoppingCart },
] as const;

type StatCard = {
  label: string;
  value: number;
  icon: LucideIcon;
  ink: string;
};

const STAT_LABELS = ["Total Bahan", "Hampir Habis", "Segera Exp", "Siap Masak"];
const STAT_ICONS = [Package, AlertTriangle, Clock, ChefHat];
const STAT_INKS = ["text-ink", "text-stamp-low", "text-stamp-exp", "text-accent"];

/** Pure chrome: header, ledger stats, tab rail. Shared with the boot state. */
function AppFrame({
  displayName,
  stats,
  badges,
  children,
}: {
  displayName: string | null;
  stats?: StatCard[];
  badges?: Record<string, number>;
  children: React.ReactNode;
}) {
  const queryClient = useQueryClient();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  const handleSignOut = async () => {
    await authClient.signOut();
    queryClient.clear();
  };

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-rule bg-paper/95 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-paper-raised">
              <ChefHat className="size-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight text-ink">DapurPintar</span>
          </div>
          {displayName === null ? (
            <div className="h-4 w-20 animate-pulse rounded bg-rule" aria-hidden="true" />
          ) : (
            <div className="flex items-center gap-2">
              <span className="hidden max-w-40 truncate text-sm text-ink-2 sm:inline">
                {displayName}
              </span>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                aria-label="Keluar dari akun"
                className="lift press flex size-9 items-center justify-center rounded-lg text-ink-3 hover:bg-paper-raised hover:text-ink"
              >
                <LogOut className="size-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-4 md:px-6 md:pt-6">
        {/* Ledger cells: mono figures, hairline rules, one ink per state. */}
        <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {STAT_LABELS.map((label, index) => {
            const Icon = STAT_ICONS[index]!;
            const ink = STAT_INKS[index]!;
            const stat = stats?.find((item) => item.label === label);
            return (
              <div
                key={label}
                className="tag rounded-2xl px-4 py-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-2">
                    {label}
                  </p>
                  <Icon className={cn("size-4", ink)} aria-hidden="true" />
                </div>
                {stat ? (
                  <p className={cn("figure mt-1 text-2xl font-bold", ink)}>{stat.value}</p>
                ) : (
                  <div className="mt-2 h-7 w-10 animate-pulse rounded bg-paper-raised" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </div>

        {/* The rail: ruled ledger with the active tab as an inked block. */}
        <nav
          aria-label="Navigasi utama"
          className="mb-4 grid grid-cols-3 gap-1 rounded-2xl border border-rule bg-card p-1"
        >
          {TABS.map((tab) => {
            const active = pathname === tab.to;
            return (
              <Link
                key={tab.to}
                to={tab.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "lift press flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-sm font-semibold transition-colors",
                  active
                    ? "border border-accent-hover bg-accent text-paper-raised"
                    : "border border-transparent text-ink-2 hover:bg-paper-raised hover:text-ink",
                )}
              >
                <tab.icon className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{tab.label}</span>
                {badges && (badges[tab.label] ?? 0) > 0 ? (
                  <span
                    className={cn(
                      "figure rounded-md px-1.5 py-0.5 text-[10px] font-bold",
                      active ? "bg-paper-raised/20" : "bg-paper text-ink-2",
                    )}
                  >
                    {badges[tab.label]}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/*
          Keyed by pathname so the page body remounts on navigation: browsers
          without the View Transition API get `.route-enter` instead of a
          snap-swap. Stats and rail stay mounted, so they do not re-animate.
        */}
        <div key={pathname} className="route-enter">
          {children}
        </div>
      </main>

      <Toaster />
    </div>
  );
}

function BootSkeleton() {
  return (
    <section aria-label="Memuat stok dapur" aria-busy="true">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="h-44 animate-pulse rounded-2xl bg-paper-raised" />
        ))}
      </div>
    </section>
  );
}

function AppShell({ session }: { session: SessionData }) {
  const pantry = usePantry();
  const recipes = useRecipes();
  const shopping = useShopping();

  const pantryItems = pantry.data ?? [];
  const recipeList = recipes.data ?? [];
  const shoppingItems = shopping.data ?? [];

  const lowStock = pantryItems.filter((item) => item.quantity <= item.minThreshold).length;
  const expiring = pantryItems.filter((item) => expiryStatus(item.expiryDate) !== "none").length;
  const readyToCook = recipeList.filter((recipe) => recipe.matchPercent === 100).length;
  const shoppingPending = shoppingItems.filter((item) => !item.isChecked).length;

  const stats: StatCard[] = [
    { label: "Total Bahan", value: pantryItems.length, icon: Package, ink: "text-ink" },
    { label: "Hampir Habis", value: lowStock, icon: AlertTriangle, ink: "text-stamp-low" },
    { label: "Segera Exp", value: expiring, icon: Clock, ink: "text-stamp-exp" },
    { label: "Siap Masak", value: readyToCook, icon: ChefHat, ink: "text-accent" },
  ];
  const badges: Record<string, number> = {
    "Ide Masakan": readyToCook,
    Belanja: shoppingPending,
  };

  return (
    <AppFrame displayName={session.user.name} stats={stats} badges={badges}>
      <Outlet />
    </AppFrame>
  );
}