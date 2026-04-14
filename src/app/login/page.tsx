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
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-bg-dark px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border-dark bg-bg-card p-8 shadow-xl shadow-black/40">
        <div className="mb-8 text-center">
          <p className="mb-2 bg-gradient-to-r from-accent-cyan via-accent-blue to-accent-purple bg-clip-text text-2xl font-black tracking-tight text-transparent">
            GVG PLATFORM
          </p>
          <h1 className="text-xl font-bold tracking-wide text-text-primary">ĐĂNG NHẬP</h1>
          <p className="mt-2 text-sm text-text-secondary">Nhập thông tin để tiếp tục</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-text-secondary">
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
              className="w-full rounded-lg border border-border-dark bg-bg-dark px-4 py-2.5 text-text-primary outline-none ring-accent-blue/30 transition placeholder:text-text-muted focus:border-accent-blue focus:ring-2"
              placeholder="username"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-text-secondary">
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
              className="w-full rounded-lg border border-border-dark bg-bg-dark px-4 py-2.5 text-text-primary outline-none ring-accent-blue/30 transition placeholder:text-text-muted focus:border-accent-blue focus:ring-2"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-accent-red/40 bg-accent-red/10 px-3 py-2 text-sm text-accent-red">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-accent-blue py-3 text-sm font-semibold text-white shadow-lg shadow-accent-blue/25 transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Đang đăng nhập…" : "Đăng nhập"}
          </button>
        </form>
      </div>
    </div>
  );
}
