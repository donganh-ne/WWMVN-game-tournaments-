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

export default function AdminDashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [counts, setCounts] = useState<CountState | null>(null);
  const [eventList, setEventList] = useState<EventItem[]>([]);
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

  useEffect(() => {
    if (status !== "authenticated") return;
    if (role !== "admin" && role !== "root") return;
    loadCounts();
  }, [status, role, loadCounts]);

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
    <div className="min-h-[calc(100vh-4rem)] bg-bg-dark px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-2 border-b border-border-dark pb-6">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-text-primary">
            Bảng điều khiển <span className="text-accent-cyan">Admin</span>
          </h1>
          <p className="text-sm text-text-secondary">
            Xin chào, <span className="text-text-primary">{session?.user?.name}</span>{" "}
            <span className="rounded bg-accent-purple/20 px-2 py-0.5 text-xs font-semibold uppercase text-accent-purple">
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
            <StatCard label="Tổng người dùng" value={counts.users} accent="text-accent-blue" border="border-accent-blue/30" />
            <StatCard label="Tổng sự kiện" value={counts.events} accent="text-accent-purple" border="border-accent-purple/30" />
            <StatCard label="Tổng đội" value={counts.teams} accent="text-accent-cyan" border="border-accent-cyan/30" />
            <StatCard label="Tổng VOD" value={counts.vods} accent="text-accent-green" border="border-accent-green/30" />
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
      className={`rounded-xl border ${border} bg-bg-card p-6 transition-colors hover:bg-bg-card-hover`}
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
