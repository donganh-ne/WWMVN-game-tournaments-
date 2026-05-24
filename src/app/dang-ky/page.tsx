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
    <div className="min-h-screen bg-bg-primary px-4 py-24 sm:px-6 lg:px-8">
      {/* Wuxia background — misty mountain peaks (training ground) */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-[0.22]" aria-hidden>
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url(https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=1920&q=80)" }}
        />
      </div>
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-bg-primary/90 via-bg-primary/65 to-bg-primary/95"
        aria-hidden
      />

      <div className="relative mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-10 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-primary/20 bg-gold-primary/5 px-3 py-1 font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-primary" />
            GVG REGISTRATION
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold text-mist-white sm:text-4xl">
            Đăng Ký Bang Hội
          </h1>
          <p className="mt-3 font-heading text-lg text-mist-gray">
            Vui lòng nhập thông tin bang hội để gửi đăng ký xét duyệt tham gia GVG.
          </p>
        </div>

        {/* ── Scroll-Form Card (Double-Bezel) ── */}
        <div className="rounded-[2rem] border border-gold-primary/12 bg-ink-surface p-[1.5px] shadow-[0_0_60px_-20px_rgba(184,147,78,0.08)]">
          <form
            onSubmit={handleSubmit}
            className="relative rounded-[calc(2rem-2px)] bg-gradient-to-br from-ink-surface via-ink-dark to-ink-surface p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.03)] sm:p-8"
          >
            <div className="space-y-6">
              <div>
                <label
                  htmlFor="guildName"
                  className="mb-1.5 block text-sm font-medium text-mist-gray"
                >
                  Tên bang hội
                </label>
                <input
                  id="guildName"
                  autoComplete="organization"
                  value={form.guildName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, guildName: e.target.value }))
                  }
                  className="w-full rounded-2xl border border-gold-primary/10 bg-ink-dark px-4 py-3 text-mist-white outline-none transition placeholder:text-stone-gray focus:border-gold-primary/40 focus:ring-2 focus:ring-gold-primary/10"
                  placeholder="Nhập tên bang hội"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="leaderName"
                  className="mb-1.5 block text-sm font-medium text-mist-gray"
                >
                  Tên bang chủ
                </label>
                <input
                  id="leaderName"
                  autoComplete="name"
                  value={form.leaderName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, leaderName: e.target.value }))
                  }
                  className="w-full rounded-2xl border border-gold-primary/10 bg-ink-dark px-4 py-3 text-mist-white outline-none transition placeholder:text-stone-gray focus:border-gold-primary/40 focus:ring-2 focus:ring-gold-primary/10"
                  placeholder="Nhập tên bang chủ"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="facebookLink"
                  className="mb-1.5 block text-sm font-medium text-mist-gray"
                >
                  Link Facebook cá nhân
                </label>
                <input
                  id="facebookLink"
                  type="url"
                  autoComplete="url"
                  value={form.facebookLink}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, facebookLink: e.target.value }))
                  }
                  className="w-full rounded-2xl border border-gold-primary/10 bg-ink-dark px-4 py-3 text-mist-white outline-none transition placeholder:text-stone-gray focus:border-gold-primary/40 focus:ring-2 focus:ring-gold-primary/10"
                  placeholder="https://facebook.com/your.profile"
                  required
                />
              </div>
            </div>

            {error && (
              <p className="mt-5 rounded-2xl border border-vermilion/25 bg-vermilion/8 px-4 py-3 text-sm text-vermilion">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-7 inline-flex w-full items-center justify-center rounded-full bg-gold-primary px-6 py-3.5 text-sm font-bold uppercase tracking-[0.1em] text-ink-black shadow-[0_0_40px_-8px_rgba(184,147,78,0.3)] transition hover:bg-gold-light hover:shadow-[0_0_56px_-8px_rgba(184,147,78,0.45)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Đang gửi..." : "Đăng Ký"}
            </button>
          </form>
        </div>
      </div>

      {/* ── Success Dialog ── */}
      {showSuccessPopup && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Đăng ký thành công"
        >
          <div className="w-full max-w-md rounded-[2rem] border border-jade/20 bg-ink-surface p-[1.5px] shadow-[0_0_60px_-15px_rgba(45,106,79,0.2)]">
            <div className="rounded-[calc(2rem-2px)] bg-gradient-to-br from-ink-surface via-ink-dark to-ink-surface p-8 shadow-[inset_0_1px_1px_rgba(255,255,255,0.03)]">
              <div className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-jade/25 bg-jade/10">
                  <svg
                    className="h-7 w-7 text-jade-light"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <h2 className="mt-4 font-display text-xl font-bold text-mist-white">
                  Đăng ký thành công
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-stone-gray">
                  Thông tin đăng ký đã được gửi thành công, vui lòng chờ đợi sẽ có người liên hệ
                  xác nhận thông tin duyệt cho bạn.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSuccessPopup(false)}
                className="mt-6 inline-flex w-full items-center justify-center rounded-full border border-gold-primary/20 bg-gold-primary/5 px-6 py-3 text-sm font-bold uppercase tracking-[0.1em] text-gold-primary transition hover:border-gold-primary/40 hover:bg-gold-primary/10 active:scale-[0.98]"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
