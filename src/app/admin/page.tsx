"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

type CountState = {
  users: number;
  events: number;
  teams: number;
  vods: number;
};

type EventItem = {
  _id: string;
  name: string;
  status: string;
  teams: unknown[];
};

type SmtpFormState = {
  host: string;
  port: string;
  secure: boolean;
  user: string;
  from: string;
  pass: string;
  hasPassword: boolean;
};

export default function AdminDashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [counts, setCounts] = useState<CountState | null>(null);
  const [eventList, setEventList] = useState<EventItem[]>([]);
  const [smtp, setSmtp] = useState<SmtpFormState>({
    host: "",
    port: "587",
    secure: false,
    user: "",
    from: "",
    pass: "",
    hasPassword: false,
  });
  const [smtpLoading, setSmtpLoading] = useState(true);
  const [smtpSaving, setSmtpSaving] = useState(false);
  const [smtpMsg, setSmtpMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [gvgEmail, setGvgEmail] = useState("");
  const [emailLoading, setEmailLoading] = useState(true);
  const [emailSaving, setEmailSaving] = useState(false);
  const [emailMsg, setEmailMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const role = session?.user?.role;

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") {
      router.replace("/");
      return;
    }
    if (role !== "admin" && role !== "root") {
      router.replace("/");
    }
  }, [status, role, router]);

  const loadCounts = useCallback(async () => {
    setError(null);
    try {
      const [usersRes, eventsRes, teamsRes, vodsRes] = await Promise.all([
        fetch("/api/users", { credentials: "include" }),
        fetch("/api/events", { credentials: "include" }),
        fetch("/api/teams", { credentials: "include" }),
        fetch("/api/vods", { credentials: "include" }),
      ]);

      if (!usersRes.ok) {
        const err = await usersRes.json().catch(() => ({}));
        throw new Error(err.error || "Không tải được danh sách người dùng");
      }
      if (!eventsRes.ok) throw new Error("Không tải được sự kiện");
      if (!teamsRes.ok) throw new Error("Không tải được đội");
      if (!vodsRes.ok) throw new Error("Không tải được VOD");

      const [users, events, teams, vods] = await Promise.all([
        usersRes.json(),
        eventsRes.json(),
        teamsRes.json(),
        vodsRes.json(),
      ]);

      const evArr = Array.isArray(events) ? events : [];
      setCounts({
        users: Array.isArray(users) ? users.length : 0,
        events: evArr.length,
        teams: Array.isArray(teams) ? teams.length : 0,
        vods: Array.isArray(vods) ? vods.length : 0,
      });
      setEventList(
        evArr.map((e: Record<string, unknown>) => ({
          _id: String(e._id),
          name: String(e.name || ""),
          status: String(e.status || "draft"),
          teams: Array.isArray(e.teams) ? e.teams : [],
        }))
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi tải dữ liệu");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadGvgEmail = useCallback(async () => {
    setEmailLoading(true);
    try {
      const res = await fetch("/api/admin/settings/gvg-register-email", { credentials: "include" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error((data as { error?: string }).error || "Không tải được email nhận đăng ký");
      }
      const email = (data as { email?: string }).email || "";
      setGvgEmail(email);
    } catch (e) {
      setEmailMsg({ type: "err", text: e instanceof Error ? e.message : "Không tải được email cài đặt" });
    } finally {
      setEmailLoading(false);
    }
  }, []);

  const loadSmtpSettings = useCallback(async () => {
    setSmtpLoading(true);
    try {
      const res = await fetch("/api/admin/settings/smtp", { credentials: "include" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error((data as { error?: string }).error || "Không tải được cấu hình SMTP");
      }
      const payload = data as {
        host?: string;
        port?: number;
        secure?: boolean;
        user?: string;
        from?: string;
        hasPassword?: boolean;
      };
      setSmtp({
        host: payload.host || "",
        port: String(payload.port || 587),
        secure: Boolean(payload.secure),
        user: payload.user || "",
        from: payload.from || "",
        pass: "",
        hasPassword: Boolean(payload.hasPassword),
      });
    } catch (e) {
      setSmtpMsg({ type: "err", text: e instanceof Error ? e.message : "Không tải được SMTP" });
    } finally {
      setSmtpLoading(false);
    }
  }, []);

  async function handleSaveSmtpSettings() {
    const port = Number(smtp.port);
    if (!smtp.host.trim() || !smtp.user.trim()) {
      setSmtpMsg({ type: "err", text: "Vui lòng nhập đầy đủ SMTP host và SMTP user" });
      return;
    }
    if (!port || Number.isNaN(port) || port < 1 || port > 65535) {
      setSmtpMsg({ type: "err", text: "SMTP port không hợp lệ" });
      return;
    }

    setSmtpSaving(true);
    setSmtpMsg(null);
    try {
      const res = await fetch("/api/admin/settings/smtp", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          host: smtp.host.trim(),
          port,
          secure: smtp.secure,
          user: smtp.user.trim(),
          from: smtp.from.trim(),
          pass: smtp.pass.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error((data as { error?: string }).error || "Lưu SMTP thất bại");
      }
      setSmtp((prev) => ({ ...prev, pass: "", hasPassword: true }));
      setSmtpMsg({ type: "ok", text: "Đã cập nhật cấu hình SMTP" });
    } catch (e) {
      setSmtpMsg({ type: "err", text: e instanceof Error ? e.message : "Lưu SMTP thất bại" });
    } finally {
      setSmtpSaving(false);
    }
  }

  async function handleSaveGvgEmail() {
    const nextEmail = gvgEmail.trim().toLowerCase();
    if (!nextEmail) {
      setEmailMsg({ type: "err", text: "Email không được để trống" });
      return;
    }

    setEmailSaving(true);
    setEmailMsg(null);
    try {
      const res = await fetch("/api/admin/settings/gvg-register-email", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: nextEmail }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error((data as { error?: string }).error || "Lưu email thất bại");
      }
      setGvgEmail((data as { email?: string }).email || nextEmail);
      setEmailMsg({ type: "ok", text: "Đã cập nhật email nhận đăng ký" });
    } catch (e) {
      setEmailMsg({ type: "err", text: e instanceof Error ? e.message : "Lưu email thất bại" });
    } finally {
      setEmailSaving(false);
    }
  }

  useEffect(() => {
    if (status !== "authenticated") return;
    if (role !== "admin" && role !== "root") return;
    loadCounts();
    loadGvgEmail();
    loadSmtpSettings();
  }, [status, role, loadCounts, loadGvgEmail, loadSmtpSettings]);

  if (status === "loading" || (status === "authenticated" && role !== "admin" && role !== "root")) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-bg-dark px-4 py-8">
        <div className="mx-auto max-w-6xl animate-pulse space-y-6">
          <div className="h-10 w-64 rounded-lg bg-bg-card" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 rounded-xl border border-border-dark bg-bg-card" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-bg-primary px-4 py-8">
      {/* Wuxia background — command pavilion */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-[0.18]" aria-hidden>
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url(https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=1920&q=80)" }}
        />
      </div>
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-bg-primary/92 via-bg-primary/70 to-bg-primary/95"
        aria-hidden
      />
      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-2 border-b border-gold-primary/10 pb-6">
          <h1 className="font-display text-3xl font-bold text-mist-white">
            Thiên Đình <span className="text-gold-primary">Admin</span>
          </h1>
          <p className="text-sm text-mist-gray">
            Xin chào, <span className="text-mist-white">{session?.user?.name}</span>{" "}
            <span className="rounded-full bg-gold-primary/15 px-2 py-0.5 font-display text-xs font-semibold uppercase text-gold-primary">
              {role}
            </span>
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-accent-red/40 bg-accent-red/10 px-4 py-3 text-sm text-accent-red">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-text-muted">Đang tải thống kê...</p>
        ) : counts ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Tổng người dùng" value={counts.users} accent="text-gold-primary" border="border-gold-primary/20" />
            <StatCard label="Tổng sự kiện" value={counts.events} accent="text-vermilion" border="border-vermilion/20" />
            <StatCard label="Tổng đội" value={counts.teams} accent="text-jade-light" border="border-jade-light/20" />
            <StatCard label="Tổng VOD" value={counts.vods} accent="text-qi-azure" border="border-qi-azure/20" />
          </div>
        ) : null}

        <section className="mt-10">
          <h2 className="mb-4 text-lg font-semibold text-text-primary">Quản lý nhanh</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <QuickLink href="/admin/users" title="Quản lý người dùng" desc="Tạo, xóa tài khoản và phân quyền" color="hover:border-accent-blue/50" />
            <QuickLink href="/admin/events/create" title="Tạo sự kiện mới" desc="Khởi tạo giải đấu mới" color="hover:border-accent-purple/50" />
            <QuickLink href="/vod" title="VOD" desc="Xem danh sách video highlight" color="hover:border-accent-green/50" />
          </div>
        </section>

        <section className="mt-10 rounded-xl border border-border-dark bg-bg-card p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-text-primary">Cấu hình SMTP</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Cấu hình này dùng để gửi email đăng ký GVG.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label>
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-text-muted">SMTP Host</span>
              <input
                value={smtp.host}
                disabled={smtpLoading || smtpSaving}
                onChange={(e) => setSmtp((prev) => ({ ...prev, host: e.target.value }))}
                placeholder="smtp.gmail.com"
                className="w-full rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-cyan disabled:opacity-60"
              />
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-text-muted">SMTP Port</span>
              <input
                value={smtp.port}
                disabled={smtpLoading || smtpSaving}
                onChange={(e) => setSmtp((prev) => ({ ...prev, port: e.target.value }))}
                placeholder="587"
                className="w-full rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-cyan disabled:opacity-60"
              />
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-text-muted">SMTP User</span>
              <input
                value={smtp.user}
                disabled={smtpLoading || smtpSaving}
                onChange={(e) => setSmtp((prev) => ({ ...prev, user: e.target.value }))}
                placeholder="your-email@example.com"
                className="w-full rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-cyan disabled:opacity-60"
              />
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-text-muted">SMTP From</span>
              <input
                value={smtp.from}
                disabled={smtpLoading || smtpSaving}
                onChange={(e) => setSmtp((prev) => ({ ...prev, from: e.target.value }))}
                placeholder="your-email@example.com"
                className="w-full rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-cyan disabled:opacity-60"
              />
            </label>
          </div>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex-1">
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-text-muted">
                SMTP Password {smtp.hasPassword ? "(để trống nếu không đổi)" : ""}
              </span>
              <input
                type="password"
                value={smtp.pass}
                disabled={smtpLoading || smtpSaving}
                onChange={(e) => setSmtp((prev) => ({ ...prev, pass: e.target.value }))}
                placeholder={smtp.hasPassword ? "••••••••" : "Nhập mật khẩu SMTP"}
                className="w-full rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-cyan disabled:opacity-60"
              />
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-text-secondary">
              <input
                type="checkbox"
                checked={smtp.secure}
                disabled={smtpLoading || smtpSaving}
                onChange={(e) => setSmtp((prev) => ({ ...prev, secure: e.target.checked }))}
                className="h-4 w-4"
              />
              SMTP Secure (SSL)
            </label>
          </div>

          <button
            type="button"
            disabled={smtpLoading || smtpSaving}
            onClick={handleSaveSmtpSettings}
            className="mt-4 rounded-lg bg-accent-cyan px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-cyan/85 disabled:opacity-60"
          >
            {smtpSaving ? "Đang lưu SMTP..." : "Lưu SMTP"}
          </button>

          {smtpMsg && (
            <p className={`mt-3 text-sm ${smtpMsg.type === "ok" ? "text-accent-green" : "text-accent-red"}`}>
              {smtpMsg.text}
            </p>
          )}
        </section>

        <section className="mt-6 rounded-xl border border-border-dark bg-bg-card p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-text-primary">Cài đặt email đăng ký GVG</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Email này sẽ nhận nội dung từ form đăng ký bang hội.
          </p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="flex-1">
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-text-muted">
                Email nhận đăng ký
              </span>
              <input
                type="email"
                value={gvgEmail}
                disabled={emailLoading || emailSaving}
                onChange={(e) => setGvgEmail(e.target.value)}
                placeholder="wwmvnrishingwind@gmail.com"
                className="w-full rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-cyan disabled:opacity-60"
              />
            </label>
            <button
              type="button"
              disabled={emailLoading || emailSaving}
              onClick={handleSaveGvgEmail}
              className="rounded-lg bg-accent-cyan px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-cyan/85 disabled:opacity-60"
            >
              {emailSaving ? "Đang lưu..." : "Lưu email"}
            </button>
          </div>

          {emailMsg && (
            <p className={`mt-3 text-sm ${emailMsg.type === "ok" ? "text-accent-green" : "text-accent-red"}`}>
              {emailMsg.text}
            </p>
          )}
        </section>

        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-text-primary">Quản lý sự kiện</h2>
            <Link
              href="/admin/events/create"
              className="rounded-lg bg-accent-purple px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-purple/80"
            >
              + Tạo sự kiện
            </Link>
          </div>
          {eventList.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border-dark bg-bg-card p-8 text-center">
              <p className="text-text-muted">Chưa có sự kiện nào. Hãy tạo sự kiện đầu tiên.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {eventList.map((ev) => {
                const statusMap: Record<string, { label: string; cls: string }> = {
                  active: { label: "Đang diễn ra", cls: "bg-accent-green/15 text-accent-green border-accent-green/40" },
                  draft: { label: "Bản nháp", cls: "bg-accent-blue/15 text-accent-blue border-accent-blue/40" },
                  completed: { label: "Đã kết thúc", cls: "bg-bg-dark text-text-muted border-border-dark" },
                };
                const st = statusMap[ev.status] || statusMap.draft;
                return (
                  <div
                    key={ev._id}
                    className="flex flex-col gap-3 rounded-xl border border-border-dark bg-bg-card p-4 transition-colors hover:bg-bg-card-hover sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-semibold text-text-primary">{ev.name}</span>
                        <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${st.cls}`}>
                          {st.label}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-text-muted">{ev.teams.length} đội tham gia</p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <Link
                        href={`/admin/events/${ev._id}/manage`}
                        className="rounded-lg bg-accent-cyan/15 px-4 py-2 text-sm font-medium text-accent-cyan transition-colors hover:bg-accent-cyan/25"
                      >
                        Quản lý
                      </Link>
                      <Link
                        href={`/events/${ev._id}`}
                        className="rounded-lg border border-border-dark px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-card-hover hover:text-text-primary"
                      >
                        Xem
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
  border,
}: {
  label: string;
  value: number;
  accent: string;
  border: string;
}) {
  return (
    <div
      className={`rounded-3xl border ${border} bg-ink-surface p-6 transition-colors hover:bg-ink-elevated`}
    >
      <p className="text-sm font-medium text-text-muted">{label}</p>
      <p className={`mt-2 text-4xl font-bold tabular-nums ${accent}`}>{value}</p>
    </div>
  );
}

function QuickLink({
  href,
  title,
  desc,
  color,
}: {
  href: string;
  title: string;
  desc: string;
  color: string;
}) {
  return (
    <Link
      href={href}
      className={`block rounded-xl border border-border-dark bg-bg-card p-5 transition-colors hover:bg-bg-card-hover ${color}`}
    >
      <span className="font-semibold text-text-primary">{title}</span>
      <p className="mt-1 text-sm text-text-secondary">{desc}</p>
    </Link>
  );
}
