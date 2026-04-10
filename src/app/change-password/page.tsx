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
        <p className="text-text-secondary">Loading...</p>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-text-primary">Đổi mật khẩu</h1>
        <p className="mt-2 text-text-secondary">Vui lòng đăng nhập trước.</p>
        <Link href="/login" className="mt-4 inline-block rounded-lg bg-accent-blue px-5 py-2.5 text-sm font-semibold text-white">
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
    <div className="min-h-[calc(100vh-4rem)] bg-bg-dark px-4 py-10">
      <div className="mx-auto max-w-md">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-text-primary">Đổi mật khẩu</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Tài khoản: <span className="text-accent-cyan">{session?.user?.name}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-border-dark bg-bg-card p-6">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-secondary">Mật khẩu hiện tại</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-lg border border-border-dark bg-bg-dark px-3 py-2.5 text-text-primary outline-none focus:border-accent-blue focus:ring-1 focus:ring-accent-blue"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-secondary">Mật khẩu mới</label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-lg border border-border-dark bg-bg-dark px-3 py-2.5 text-text-primary outline-none focus:border-accent-blue focus:ring-1 focus:ring-accent-blue"
              placeholder="Tối thiểu 6 ký tự"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-secondary">Xác nhận mật khẩu mới</label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-lg border border-border-dark bg-bg-dark px-3 py-2.5 text-text-primary outline-none focus:border-accent-blue focus:ring-1 focus:ring-accent-blue"
            />
          </div>

          {message && (
            <p className={`text-sm ${message.type === "ok" ? "text-accent-green" : "text-accent-red"}`}>
              {message.text}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-accent-blue px-4 py-2.5 font-medium text-white transition-colors hover:bg-accent-blue/90 disabled:opacity-50"
          >
            {submitting ? "Đang xử lý..." : "Đổi mật khẩu"}
          </button>
        </form>
      </div>
    </div>
  );
}
