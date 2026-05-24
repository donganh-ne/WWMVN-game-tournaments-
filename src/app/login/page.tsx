"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const result = await signIn("credentials", {
        username,
        password,
        redirect: false,
        callbackUrl: "/",
      });
      if (result?.error) {
        setError("Tên đăng nhập hoặc mật khẩu không đúng.");
        return;
      }
      if (result?.ok) {
        router.push("/");
        router.refresh();
      }
    } catch {
      setError("Đăng nhập thất bại. Vui lòng thử lại.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-bg-primary px-4 py-12">
      {/* Wuxia background — ornate gateway to misty mountains */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-[0.20]" aria-hidden>
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url(https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80)" }}
        />
      </div>
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-bg-primary/90 via-bg-primary/70 to-bg-primary/95"
        aria-hidden
      />

      {/* ── Scroll-Form Card (Double-Bezel) ── */}
      <div className="relative w-full max-w-md rounded-[2rem] border border-gold-primary/15 bg-ink-surface p-[1.5px] shadow-[0_0_60px_-20px_rgba(184,147,78,0.1)]">
        <div className="relative rounded-[calc(2rem-2px)] bg-gradient-to-br from-ink-surface via-ink-dark to-ink-surface p-8 shadow-[inset_0_1px_1px_rgba(255,255,255,0.03)]">
          {/* Vermillion seal branding */}
          <div className="mb-8 text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-vermilion/25 bg-vermilion/8 px-3 py-1 font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-vermilion">
              <span className="h-1.5 w-1.5 rounded-full bg-vermilion" />
              GVG TOURNAMENT
            </span>
            <h1 className="mt-4 font-display text-2xl font-bold text-mist-white">Đăng Nhập</h1>
            <p className="mt-2 font-heading text-sm text-mist-gray">
              Nhập thông tin để bước vào giang hồ
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="username"
                className="mb-1.5 block text-sm font-medium text-mist-gray"
              >
                Tên đăng nhập
              </label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full rounded-2xl border border-gold-primary/10 bg-ink-dark px-4 py-3 text-mist-white outline-none transition placeholder:text-stone-gray focus:border-gold-primary/40 focus:ring-2 focus:ring-gold-primary/10"
                placeholder="username"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-mist-gray"
              >
                Mật khẩu
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-2xl border border-gold-primary/10 bg-ink-dark px-4 py-3 text-mist-white outline-none transition placeholder:text-stone-gray focus:border-gold-primary/40 focus:ring-2 focus:ring-gold-primary/10"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="rounded-2xl border border-vermilion/25 bg-vermilion/8 px-4 py-3 text-sm text-vermilion">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-full bg-gold-primary px-6 py-3.5 text-sm font-bold uppercase tracking-[0.1em] text-ink-black shadow-[0_0_40px_-8px_rgba(184,147,78,0.3)] transition hover:bg-gold-light hover:shadow-[0_0_56px_-8px_rgba(184,147,78,0.45)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pending ? "Đang đăng nhập…" : "Đăng Nhập"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
