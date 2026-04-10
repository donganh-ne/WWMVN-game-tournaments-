"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Fragment, FormEvent, useCallback, useEffect, useState } from "react";

type TeamRef = {
  _id: string;
  name?: string;
  userId?: { username?: string } | string;
};

type UserRow = {
  _id: string;
  username: string;
  role: string;
  teamId?: TeamRef | null;
};

function teamLabel(team: TeamRef | null | undefined): string {
  if (!team) return "—";
  if (team.name) return team.name;
  const u = team.userId;
  if (u && typeof u === "object" && "username" in u && u.username) return u.username;
  return String(team._id);
}

export default function AdminUsersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const role = session?.user?.role;
  const isRoot = role === "root";

  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [newRole, setNewRole] = useState<"user" | "admin">("user");
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editPassword, setEditPassword] = useState("");
  const [editMsg, setEditMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [editLoading, setEditLoading] = useState(false);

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

  const loadUsers = useCallback(async () => {
    setListError(null);
    try {
      const res = await fetch("/api/users", { credentials: "include" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không tải được danh sách");
      setUsers(Array.isArray(data) ? data : []);
    } catch (e) {
      setListError(e instanceof Error ? e.message : "Lỗi tải dữ liệu");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status !== "authenticated") return;
    if (role !== "admin" && role !== "root") return;
    loadUsers();
  }, [status, role, loadUsers]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const body: { username: string; password: string; role?: string } = { username, password };
      if (isRoot) body.role = newRole;

      const res = await fetch("/api/users", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Tạo tài khoản thất bại");

      setUsername("");
      setPassword("");
      setNewRole("user");
      await loadUsers();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Lỗi");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleEditSave(id: string) {
    if (!editPassword.trim()) {
      setEditMsg({ type: "err", text: "Nhập mật khẩu mới để áp dụng thay đổi" });
      return;
    }
    if (editPassword.length < 6) {
      setEditMsg({ type: "err", text: "Mật khẩu phải có ít nhất 6 ký tự" });
      return;
    }
    setEditLoading(true);
    setEditMsg(null);
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword: editPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as any).error || "Cập nhật thất bại");
      setEditMsg({ type: "ok", text: "Đã cập nhật mật khẩu thành công" });
      setEditPassword("");
      setTimeout(() => {
        setEditingUserId(null);
        setEditMsg(null);
      }, 2000);
    } catch (e) {
      setEditMsg({ type: "err", text: e instanceof Error ? e.message : "Lỗi" });
    } finally {
      setEditLoading(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Xóa người dùng "${name}"? Hành động không hoàn tác.`)) return;
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Xóa thất bại");
      await loadUsers();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Lỗi xóa");
    }
  }

  if (status === "loading" || (status === "authenticated" && role !== "admin" && role !== "root")) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-bg-dark px-4 py-8">
        <div className="mx-auto max-w-5xl animate-pulse space-y-4">
          <div className="h-10 w-48 rounded bg-bg-card" />
          <div className="h-64 rounded-xl border border-border-dark bg-bg-card" />
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") return null;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-bg-dark px-4 py-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border-dark pb-6">
          <div>
            <Link href="/admin" className="text-sm text-accent-blue hover:underline">
              ← Admin
            </Link>
            <h1 className="mt-2 font-heading text-2xl font-bold text-text-primary">Quản lý người dùng</h1>
            <p className="mt-1 text-sm text-text-secondary">Danh sách tài khoản, vai trò và đội liên kết</p>
          </div>
        </div>

        <section className="mb-10 rounded-xl border border-border-dark bg-bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold text-text-primary">Tạo người dùng mới</h2>
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium uppercase tracking-wide text-text-muted">Tên đăng nhập</span>
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-text-primary outline-none focus:border-accent-blue"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium uppercase tracking-wide text-text-muted">Mật khẩu</span>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-text-primary outline-none focus:border-accent-blue"
              />
            </label>
            {isRoot ? (
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium uppercase tracking-wide text-text-muted">Vai trò</span>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as "user" | "admin")}
                  className="rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-text-primary outline-none focus:border-accent-purple"
                >
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                </select>
              </label>
            ) : (
              <div className="flex flex-col justify-end text-sm text-text-secondary">
                Admin chỉ có thể tạo tài khoản <span className="text-accent-cyan">user</span>.
              </div>
            )}
            <div className="flex items-end">
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-accent-blue px-4 py-2 font-medium text-white transition-colors hover:bg-accent-blue/90 disabled:opacity-50"
              >
                {submitting ? "Đang tạo..." : "Tạo tài khoản"}
              </button>
            </div>
          </form>
          {formError && <p className="mt-3 text-sm text-accent-red">{formError}</p>}
        </section>

        <section>
          <h2 className="mb-4 text-lg font-semibold text-text-primary">Danh sách</h2>
          {listError && (
            <div className="mb-4 rounded-lg border border-accent-red/40 bg-accent-red/10 px-4 py-3 text-sm text-accent-red">
              {listError}
            </div>
          )}
          {loading ? (
            <p className="text-text-muted">Đang tải...</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border-dark">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border-dark bg-bg-card-hover">
                    <th className="px-4 py-3 font-semibold text-text-secondary">Người dùng</th>
                    <th className="px-4 py-3 font-semibold text-text-secondary">Vai trò</th>
                    <th className="px-4 py-3 font-semibold text-text-secondary">Đội</th>
                    <th className="px-4 py-3 font-semibold text-text-secondary text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <Fragment key={u._id}>
                    <tr className="border-b border-border-dark/80 bg-bg-card transition-colors hover:bg-bg-card-hover">
                      <td className="px-4 py-3 font-medium text-text-primary">{u.username}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded px-2 py-0.5 text-xs font-bold uppercase ${
                            u.role === "root"
                              ? "bg-accent-orange/20 text-accent-orange"
                              : u.role === "admin"
                                ? "bg-accent-purple/20 text-accent-purple"
                                : "bg-accent-cyan/20 text-accent-cyan"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-text-secondary">{teamLabel(u.teamId)}</td>
                      <td className="px-4 py-3 text-right">
                        {u.role !== "root" && (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingUserId(editingUserId === u._id ? null : u._id);
                                setEditPassword("");
                                setEditMsg(null);
                              }}
                              className="rounded-lg border border-accent-cyan/40 px-3 py-1.5 text-xs font-medium text-accent-cyan transition-colors hover:bg-accent-cyan/10"
                            >
                              Chỉnh sửa
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(u._id, u.username)}
                              className="rounded-lg border border-accent-red/40 px-3 py-1.5 text-xs font-medium text-accent-red transition-colors hover:bg-accent-red/10"
                            >
                              Xóa
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                    {editingUserId === u._id && (
                      <tr className="border-b border-border-dark/80 bg-bg-dark/60">
                        <td colSpan={4} className="px-4 py-4">
                          <div className="flex flex-col gap-4 sm:max-w-md">
                            <label className="flex flex-col gap-1.5">
                              <span className="text-xs font-medium uppercase tracking-wide text-text-muted">Tên đăng nhập</span>
                              <input
                                readOnly
                                disabled
                                value={u.username}
                                className="cursor-not-allowed rounded-lg border border-border-dark bg-bg-card px-3 py-2 text-sm text-text-secondary outline-none"
                              />
                            </label>
                            <label className="flex flex-col gap-1.5">
                              <span className="text-xs font-medium uppercase tracking-wide text-text-muted">Mật khẩu mới</span>
                              <input
                                type="password"
                                autoComplete="new-password"
                                value={editPassword}
                                onChange={(e) => setEditPassword(e.target.value)}
                                placeholder="Tối thiểu 6 ký tự"
                                className="rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-cyan"
                              />
                            </label>
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                disabled={editLoading}
                                onClick={() => handleEditSave(u._id)}
                                className="rounded-lg bg-accent-cyan px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-cyan/80 disabled:opacity-50"
                              >
                                {editLoading ? "Đang lưu..." : "Áp dụng thay đổi"}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingUserId(null);
                                  setEditPassword("");
                                  setEditMsg(null);
                                }}
                                className="rounded-lg border border-border-dark px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:border-accent-cyan/40 hover:text-text-primary"
                              >
                                Hủy
                              </button>
                              {editMsg && (
                                <span
                                  className={`text-sm ${editMsg.type === "ok" ? "text-accent-green" : "text-accent-red"}`}
                                >
                                  {editMsg.text}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
              {users.length === 0 && !listError && (
                <p className="p-6 text-center text-text-muted">Chưa có người dùng nào.</p>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
