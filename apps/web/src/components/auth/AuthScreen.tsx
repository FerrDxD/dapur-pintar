import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ChefHat, Loader2 } from "lucide-react";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { authClient } from "../../lib/auth-client";

type Mode = "signin" | "signup";

function authErrorMessage(mode: Mode, status: number | undefined): string {
  if (mode === "signin") {
    return "Email atau kata sandi salah.";
  }
  if (status === 422 || status === 409) {
    return "Email sudah terdaftar. Coba masuk saja.";
  }
  if (status === 400) {
    return "Data pendaftaran tidak valid. Periksa kembali email dan kata sandi.";
  }
  return "Terjadi kesalahan. Silakan coba lagi.";
}

/** The gate: a kraft tag with the stamped wordmark and a punched edge. */
export function AuthScreen() {
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const result =
        mode === "signin"
          ? await authClient.signIn.email({ email, password })
          : await authClient.signUp.email({ email, password, name });
      if (result.error) {
        setError(authErrorMessage(mode, result.error.status));
        return;
      }
      await queryClient.invalidateQueries();
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-7 flex flex-col items-center text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-paper-raised shadow-[2px_2px_0_rgba(33,29,23,0.08),6px_10px_20px_-8px_rgba(4,120,87,0.45)]">
            <ChefHat className="size-8" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink">DapurPintar</h1>
          <p className="mt-2 text-sm text-ink-2">
            Catat stok dapur, temukan resep dari bahan yang ada, belanja seperlunya.
          </p>
        </div>

        <div className="tag rounded-2xl p-5 pt-7 shadow-[2px_2px_0_rgba(33,29,23,0.05),10px_18px_36px_-14px_rgba(33,29,23,0.3)]">
          <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center gap-10 pt-2">
            {Array.from({ length: 3 }).map((_, index) => (
              <span
                key={index}
                className="block size-2 rounded-full bg-paper shadow-[inset_0_1px_1px_rgba(33,29,23,0.35),0_0_0_1px_var(--color-rule)]"
              />
            ))}
          </div>

          <div
            className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-rule bg-paper p-1"
            role="tablist"
            aria-label="Pilih masuk atau daftar"
          >
            {(
              [
                { value: "signin", label: "Masuk" },
                { value: "signup", label: "Daftar" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={mode === tab.value}
                onClick={() => switchMode(tab.value)}
                className={
                  mode === tab.value
                    ? "rounded-lg border border-accent-hover bg-accent px-3 py-2 text-sm font-semibold text-paper-raised"
                    : "rounded-lg px-3 py-2 text-sm font-medium text-ink-2 hover:text-ink"
                }
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" ? (
              <Input
                label="Nama"
                autoComplete="name"
                placeholder="Nama kamu"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                minLength={2}
              />
            ) : null}
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="nama@email.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <Input
              label="Kata sandi"
              type="password"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              placeholder="Minimal 8 karakter"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={8}
            />
            {error ? (
              <p
                role="alert"
                className="stamp w-full justify-center border-stamp-exp/40 bg-stamp-exp-soft py-2 text-stamp-exp"
              >
                {error}
              </p>
            ) : null}
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              {mode === "signin" ? "Masuk" : "Buat akun"}
            </Button>
          </form>
        </div>
        <p className="mt-4 text-center text-xs text-ink-3">Data dapurmu tersimpan aman per akun.</p>
      </div>
    </main>
  );
}