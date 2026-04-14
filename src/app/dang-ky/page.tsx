"use client";

import { FormEvent, useState } from "react";

type FormState = {
  guildName: string;
  leaderName: string;
  facebookLink: string;
};

const initialForm: FormState = {
  guildName: "",
  leaderName: "",
  facebookLink: "",
};

export default function DangKyPage() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/gvg-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Đăng ký thất bại. Vui lòng thử lại.");
        return;
      }

      setForm(initialForm);
      setShowSuccessPopup(true);
    } catch {
      setError("Không thể kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-bg-dark px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 text-center">
          <p className="mb-3 inline-flex rounded-full border border-accent-cyan/35 bg-accent-cyan/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-accent-cyan">
            GVG REGISTRATION
          </p>
          <h1 className="text-3xl font-black tracking-tight text-text-primary sm:text-4xl">ĐĂNG KÝ GVG BANG HỘI</h1>
          <p className="mt-3 text-text-secondary">
            Vui lòng nhập thông tin bang hội để gửi đăng ký xét duyệt tham gia GVG.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-border-dark bg-bg-card p-5 shadow-[0_20px_50px_-25px_rgba(0,0,0,0.65)] sm:p-7"
        >
          <div className="space-y-5">
            <div>
              <label htmlFor="guildName" className="mb-1.5 block text-sm font-semibold text-text-primary">
                Tên bang hội
              </label>
              <input
                id="guildName"
                value={form.guildName}
                onChange={(e) => setForm((prev) => ({ ...prev, guildName: e.target.value }))}
                className="w-full rounded-lg border border-border-dark bg-bg-dark px-4 py-2.5 text-sm text-text-primary outline-none transition focus:border-accent-cyan"
                placeholder="Nhập tên bang hội"
                required
              />
            </div>

            <div>
              <label htmlFor="leaderName" className="mb-1.5 block text-sm font-semibold text-text-primary">
                Tên bang chủ
              </label>
              <input
                id="leaderName"
                value={form.leaderName}
                onChange={(e) => setForm((prev) => ({ ...prev, leaderName: e.target.value }))}
                className="w-full rounded-lg border border-border-dark bg-bg-dark px-4 py-2.5 text-sm text-text-primary outline-none transition focus:border-accent-cyan"
                placeholder="Nhập tên bang chủ"
                required
              />
            </div>

            <div>
              <label htmlFor="facebookLink" className="mb-1.5 block text-sm font-semibold text-text-primary">
                Link Facebook cá nhân
              </label>
              <input
                id="facebookLink"
                type="url"
                value={form.facebookLink}
                onChange={(e) => setForm((prev) => ({ ...prev, facebookLink: e.target.value }))}
                className="w-full rounded-lg border border-border-dark bg-bg-dark px-4 py-2.5 text-sm text-text-primary outline-none transition focus:border-accent-cyan"
                placeholder="https://facebook.com/your.profile"
                required
              />
            </div>
          </div>

          {error && (
            <p className="mt-4 rounded-lg border border-accent-red/40 bg-accent-red/10 px-3 py-2 text-sm text-accent-red">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 inline-flex w-full items-center justify-center rounded-lg border border-accent-cyan/45 bg-accent-cyan/15 px-4 py-3 text-sm font-bold uppercase tracking-wider text-accent-cyan transition hover:bg-accent-cyan/25 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? "Đang gửi..." : "Đăng ký"}
          </button>
        </form>
      </div>

      {showSuccessPopup && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-md rounded-2xl border border-border-dark bg-bg-card p-6 shadow-2xl">
            <h2 className="text-xl font-black text-text-primary">Đăng ký thành công</h2>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              Thông tin đăng ký đã được gửi thành công, vui lòng chờ đợi sẽ có người liên hệ xác nhận thông tin duyệt cho bạn.
            </p>
            <button
              type="button"
              onClick={() => setShowSuccessPopup(false)}
              className="mt-6 inline-flex w-full items-center justify-center rounded-lg border border-accent-cyan/40 bg-accent-cyan/15 py-2.5 text-sm font-bold uppercase tracking-wider text-accent-cyan transition hover:bg-accent-cyan/25"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
