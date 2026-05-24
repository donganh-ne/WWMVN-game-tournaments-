"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function ChangePasswordPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  if (status === "loading") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-stone-gray">Đang tải...</p>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-mist-white">Đổi mật khẩu</h1>
        <p className="mt-2 text-mist-gray">Vui lòng đăng nhập trước.</p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-full bg-gold-primary px-6 py-3 text-sm font-bold uppercase tracking-[0.1em] text-ink-black transition hover:bg-gold-light active:scale-[0.98]"
        >
          Đăng nhập
        </Link>
      </div>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);

    if (newPassword !== confirmPassword) {
      setMessage({ type: "err", text: "Mật khẩu mới không khớp" });
      return;
    }
    if (newPassword.length < 6) {
      setMessage({ type: "err", text: "Mật khẩu mới phải có ít nhất 6 ký tự" });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/users/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "err", text: data.error || "Đổi mật khẩu thất bại" });
        return;
      }
      setMessage({ type: "ok", text: "Đổi mật khẩu thành công!" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setMessage({ type: "err", text: "Lỗi kết nối" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-ink-dark px-4 py-24">
      <div className="mx-auto max-w-md">
        <div className="mb-8">
          <h1 className="font-display text-2xl font-bold text-mist-white">Đổi mật khẩu</h1>
          <p className="mt-1 text-sm text-mist-gray">
            Tài khoản:{" "}
            <span className="text-gold-primary">{session?.user?.name}</span>
          </p>
        </div>

        {/* ── Scroll-Form Card ── */}
        <div className="rounded-[2rem] border border-gold-primary/12 bg-ink-surface p-[1.5px] shadow-[0_0_60px_-20px_rgba(184,147,78,0.08)]">
          <form
            onSubmit={handleSubmit}
            className="rounded-[calc(2rem-2px)] bg-gradient-to-br from-ink-surface via-ink-dark to-ink-surface p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.03)]"
          >
            <div className="space-y-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-mist-gray">
                  Mật khẩu hiện tại
                </label>
                <input
                  type="password"
                  autoComplete="current-password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-2xl border border-gold-primary/10 bg-ink-dark px-4 py-3 text-mist-white outline-none transition focus:border-gold-primary/40 focus:ring-2 focus:ring-gold-primary/10"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-mist-gray">
                  Mật khẩu mới
                </label>
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-2xl border border-gold-primary/10 bg-ink-dark px-4 py-3 text-mist-white outline-none transition focus:border-gold-primary/40 focus:ring-2 focus:ring-gold-primary/10"
                  placeholder="Tối thiểu 6 ký tự"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-mist-gray">
                  Xác nhận mật khẩu mới
                </label>
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-2xl border border-gold-primary/10 bg-ink-dark px-4 py-3 text-mist-white outline-none transition focus:border-gold-primary/40 focus:ring-2 focus:ring-gold-primary/10"
                />
              </div>
            </div>

            {message && (
              <p
                className={`mt-4 rounded-2xl px-4 py-3 text-sm ${
                  message.type === "ok"
                    ? "border border-jade/20 bg-jade/8 text-jade-light"
                    : "border border-vermilion/20 bg-vermilion/8 text-vermilion"
                }`}
              >
                {message.text}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 w-full rounded-full bg-gold-primary px-4 py-3 text-sm font-bold uppercase tracking-[0.1em] text-ink-black shadow-[0_0_40px_-8px_rgba(184,147,78,0.3)] transition hover:bg-gold-light hover:shadow-[0_0_56px_-8px_rgba(184,147,78,0.45)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55"
            >
              {submitting ? "Đang xử lý..." : "Đổi Mật Khẩu"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
