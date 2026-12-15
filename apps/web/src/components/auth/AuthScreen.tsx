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
    <main className="flex min-h-dvh items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/25">
            <ChefHat className="size-8" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            DapurPintar
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola stok dapur, temukan ide masakan, belanja lebih cerdas.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
            {(
              [
                { value: "signin", label: "Masuk" },
                { value: "signup", label: "Daftar" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => switchMode(tab.value)}
                aria-pressed={mode === tab.value}
                className={
                  mode === tab.value
                    ? "rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-900 shadow-sm"
                    : "rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:text-slate-700"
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
              <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {error}
              </p>
            ) : null}
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              {mode === "signin" ? "Masuk" : "Buat akun"}
            </Button>
          </form>
        </div>
        <p className="mt-4 text-center text-xs text-slate-400">
          Data dapurmu tersimpan aman per akun.
        </p>
      </div>
    </main>
  );
}
