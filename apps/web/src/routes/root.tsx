import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ChefHat,
  Clock,
  LogOut,
  Package,
  ShoppingCart,
  Loader2,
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

  if (session.isPending) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-slate-50">
        <Loader2 className="size-8 animate-spin text-emerald-600" aria-label="Memuat aplikasi" />
      </main>
    );
  }

  if (session.isError) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-slate-50 px-4 text-center">
        <p className="text-sm text-slate-600">Gagal menghubungi server.</p>
        <button
          type="button"
          onClick={() => void session.refetch()}
          className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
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

type StatCard = {
  label: string;
  value: number;
  icon: LucideIcon;
  tone: string;
};

function AppShell({ session }: { session: SessionData }) {
  const queryClient = useQueryClient();
  const pantry = usePantry();
  const recipes = useRecipes();
  const shopping = useShopping();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  const pantryItems = pantry.data ?? [];
  const recipeList = recipes.data ?? [];
  const shoppingItems = shopping.data ?? [];

  const lowStock = pantryItems.filter(
    (item) => item.quantity <= item.minThreshold,
  ).length;
  const expiring = pantryItems.filter(
    (item) => expiryStatus(item.expiryDate) !== "none",
  ).length;
  const readyToCook = recipeList.filter((recipe) => recipe.matchPercent === 100).length;
  const shoppingPending = shoppingItems.filter((item) => !item.isChecked).length;

  const stats: StatCard[] = [
    { label: "Total Bahan", value: pantryItems.length, icon: Package, tone: "text-slate-900" },
    { label: "Hampir Habis", value: lowStock, icon: AlertTriangle, tone: "text-amber-600" },
    { label: "Segera Exp", value: expiring, icon: Clock, tone: "text-rose-600" },
    { label: "Siap Masak", value: readyToCook, icon: ChefHat, tone: "text-emerald-600" },
  ];

  const tabs = [
    { to: "/", label: "Stok Dapur", icon: Package, badge: 0 },
    { to: "/resep", label: "Ide Masakan", icon: ChefHat, badge: readyToCook },
    { to: "/belanja", label: "Belanja", icon: ShoppingCart, badge: shoppingPending },
  ] as const;

  const handleSignOut = async () => {
    await authClient.signOut();
    queryClient.clear();
  };

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <ChefHat className="size-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              DapurPintar
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden max-w-40 truncate text-sm text-slate-500 sm:inline">
              {session.user.name}
            </span>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              aria-label="Keluar dari akun"
              className="flex size-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <LogOut className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-4 md:px-6 md:pt-6">
        <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                <stat.icon className={cn("size-4", stat.tone)} aria-hidden="true" />
              </div>
              <p className={cn("mt-1 text-2xl font-bold tabular-nums", stat.tone)}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <nav
          aria-label="Navigasi utama"
          className="mb-4 grid grid-cols-3 gap-1 rounded-2xl border border-slate-200 bg-white p-1"
        >
          {tabs.map((tab) => {
            const active = pathname === tab.to;
            return (
              <Link
                key={tab.to}
                to={tab.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-sm font-semibold transition-colors",
                  active
                    ? "bg-emerald-700 text-white shadow-sm"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-700",
                )}
              >
                <tab.icon className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{tab.label}</span>
                {tab.badge > 0 ? (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                      active ? "bg-white text-emerald-700" : "bg-slate-100 text-slate-600",
                    )}
                  >
                    {tab.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <Outlet />
      </main>

      <Toaster />
    </div>
  );
}
