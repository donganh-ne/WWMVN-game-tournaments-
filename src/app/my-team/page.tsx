"use client";

import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import ImageCropper from "@/components/ui/ImageCropper";

type TeamPayload = {
  name: string;
  leaderName: string;
  members: string[];
  image: string;
};

const emptyTeam: TeamPayload = {
  name: "",
  leaderName: "",
  members: [""],
  image: "",
};

export default function MyTeamPage() {
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [team, setTeam] = useState<TeamPayload>(emptyTeam);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [cropFile, setCropFile] = useState<File | null>(null);

  const loadTeam = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch("/api/teams/me", { credentials: "include" });
      if (res.status === 404) {
        setTeam(emptyTeam);
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setLoadError((data as { error?: string }).error || "Could not load team");
        return;
      }
      const data = await res.json();
      setTeam({
        name: data.name ?? "",
        leaderName: data.leaderName ?? "",
        members:
          Array.isArray(data.members) && data.members.length > 0 ? data.members.map(String) : [""],
        image: data.image ?? "",
      });
    } catch {
      setLoadError("Network error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated") loadTeam();
    if (status === "unauthenticated") setLoading(false);
  }, [status, loadTeam]);

  async function uploadFile(fileOrBlob: File | Blob) {
    setUploading(true);
    setMessage(null);
    try {
      const fd = new FormData();
      const filename = fileOrBlob instanceof File ? fileOrBlob.name : "cropped.png";
      fd.append("file", fileOrBlob, filename);
      const res = await fetch("/api/upload", { method: "POST", body: fd, credentials: "include" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage({ type: "err", text: (data as { error?: string }).error || "Upload failed" });
        return;
      }
      const url = (data as { url?: string }).url;
      if (url) setTeam((t) => ({ ...t, image: url }));
    } catch {
      setMessage({ type: "err", text: "Upload failed" });
    } finally {
      setUploading(false);
    }
  }

  function handleCropComplete(blob: Blob, _previewUrl: string) {
    setCropFile(null);
    void uploadFile(blob);
  }

  function openCropper(file: File) {
    if (!file.type.startsWith("image/")) return;
    setCropFile(file);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) openCropper(file);
  }

  function onFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) openCropper(file);
    e.target.value = "";
  }

  function updateMember(i: number, value: string) {
    setTeam((t) => {
      const next = [...t.members];
      next[i] = value;
      return { ...t, members: next };
    });
  }

  function addMember() {
    setTeam((t) => ({ ...t, members: [...t.members, ""] }));
  }

  function removeMember(i: number) {
    setTeam((t) => ({
      ...t,
      members: t.members.length <= 1 ? [""] : t.members.filter((_, idx) => idx !== i),
    }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const members = team.members.map((m) => m.trim()).filter(Boolean);
    try {
      const res = await fetch("/api/teams/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: team.name.trim(),
          leaderName: team.leaderName.trim(),
          members,
          image: team.image.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage({ type: "err", text: (data as { error?: string }).error || "Save failed" });
        return;
      }
      setMessage({ type: "ok", text: "Team saved." });
      await loadTeam();
    } catch {
      setMessage({ type: "err", text: "Network error" });
    } finally {
      setSaving(false);
    }
  }

  if (status === "loading" || (status === "authenticated" && loading)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-bg-dark">
        <p className="text-text-secondary">Loading…</p>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-text-primary">Đội của tôi</h1>
        <p className="mt-2 text-text-secondary">Đăng nhập để chỉnh sửa thông tin đội.</p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-lg bg-accent-blue px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-blue/90"
        >
          Đăng nhập
        </Link>
      </div>
    );
  }

  const user = session?.user as { role?: string } | undefined;
  if (user?.role !== "user") {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-text-primary">Đội của tôi</h1>
        <p className="mt-2 text-text-secondary">Trang này chỉ dành cho tài khoản người chơi.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary pt-16">
      {/* Wuxia background — bamboo forest (clan hall) */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-[0.20]" aria-hidden>
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url(https://images.unsplash.com/photo-1518156679553-4f23e7beefd3?w=1920&q=80)" }}
        />
      </div>
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-bg-primary/92 via-bg-primary/65 to-bg-primary/95"
        aria-hidden
      />
      {/* Banner header */}
      <header className="relative overflow-hidden border-b border-gold-primary/8 bg-gradient-to-r from-ink-surface via-ink-elevated/40 to-ink-surface">
        <div className="relative mx-auto max-w-5xl px-4 py-5 sm:px-6 lg:px-8">
          <p className="text-center font-display text-xs font-semibold uppercase tracking-[0.25em] text-gold-primary sm:text-sm">
            <span>Môn Phái Của Bạn</span>
            <span className="mx-2 text-stone-gray">|</span>
            <span>ĐĂNG KÝ GIẢI ĐẤU</span>
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-mist-white sm:text-3xl">
              Đăng Ký & Chỉnh Sửa Đội Tuyển
            </h1>
            <p className="mt-2 text-mist-gray">
              Cập nhật logo, tên đội, bang chủ và danh sách thành viên tham gia giải đấu.
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center rounded-full border border-gold-primary/25 bg-gold-primary/8 px-3 py-1.5 font-display text-xs font-semibold uppercase tracking-[0.12em] text-gold-primary">
            FIRST STAND 2024
          </span>
        </div>

        {/* Requirements checklist — green check_circle */}
        <ul className="mb-8 space-y-3 rounded-3xl border border-gold-primary/8 bg-ink-surface p-5">
          {[
            "Tối thiểu 5 thành viên chính thức.",
            "Logo đội tuyển định dạng PNG/JPG (Min 500x500px).",
            "Tất cả thành viên phải trên 16 tuổi.",
          ].map((text) => (
            <li key={text} className="flex items-start gap-3 text-sm text-mist-gray sm:text-base">
              <span className="mt-0.5 shrink-0 text-jade-light" aria-hidden>
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
              </span>
              <span className="leading-snug">{text}</span>
            </li>
          ))}
        </ul>

        {loadError && (
          <p className="mb-4 rounded-lg border border-accent-red/40 bg-accent-red/10 px-4 py-3 text-sm text-accent-red">
            {loadError}
          </p>
        )}

        <form
          onSubmit={handleSave}
          className="rounded-3xl border border-gold-primary/10 bg-ink-surface p-6 shadow-[0_0_60px_-20px_rgba(0,0,0,0.4)] sm:p-8"
        >
          {/* LOGO ĐỘI + upload_file + add — Stitch */}
          <div className="mb-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                LOGO ĐỘI
              </span>
            </div>
            <label
              htmlFor="team-logo-upload"
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border-dark bg-bg-card-hover px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-accent-cyan transition hover:border-accent-cyan/50 hover:bg-bg-dark"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
              </svg>
              add
            </label>
          </div>

          <div
            onDragEnter={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              setDragActive(false);
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            className={`relative flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 transition-colors ${
              dragActive
                ? "border-accent-cyan bg-accent-cyan/5"
                : "border-border-dark bg-bg-dark/50 hover:border-accent-purple/50"
            }`}
          >
            <div className="pointer-events-none flex flex-col items-center text-center">
              <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-bg-card-hover text-accent-cyan">
                {/* Material-style upload_file */}
                <svg className="h-8 w-8" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
                  <path d="M9 16h6v-6h4l-7-7-7 7h4v6zm-4 2h14v2H5v-2z" />
                </svg>
              </span>
              {team.image ? (
                <div className="relative mt-2 h-28 w-28 overflow-hidden rounded-xl border border-border-dark bg-bg-dark">
                  <Image
                    src={team.image}
                    alt="Team logo"
                    fill
                    className="object-contain p-2"
                    unoptimized={team.image.startsWith("/uploads/")}
                  />
                </div>
              ) : (
                <>
                  <p className="font-medium text-text-primary">Kéo thả ảnh vào đây hoặc bấm vùng này</p>
                  <p className="mt-1 text-sm text-text-muted">Chấp nhận PNG, JPG</p>
                </>
              )}
            </div>
            <input
              id="team-logo-upload"
              type="file"
              accept="image/*"
              className="absolute inset-0 z-10 h-full min-h-[180px] w-full cursor-pointer opacity-0"
              onChange={onFileInput}
              disabled={uploading}
            />
            {uploading && (
              <p className="relative z-20 mt-3 text-sm text-accent-cyan">Đang tải lên…</p>
            )}
          </div>

          <div className="mt-6 border-t border-border-dark pt-6">
            <h2 className="text-lg font-bold text-text-primary">Ảnh Đại Diện Đội Tuyển</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Hãy tải lên biểu tượng đại diện cho đội của bạn. Ảnh sẽ hiển thị trên bảng xếp hạng và hồ sơ
              đội.
            </p>
            <p className="mt-2 text-xs text-text-muted">Kích thước khuyên dùng: 1024 x 1024 px</p>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="sm:col-span-1">
              <label
                htmlFor="team-name"
                className="mb-1.5 block text-sm font-medium text-text-secondary"
              >
                Tên Đội Tuyển
              </label>
              <input
                id="team-name"
                value={team.name}
                onChange={(e) => setTeam((t) => ({ ...t, name: e.target.value }))}
                className="w-full rounded-lg border border-border-dark bg-bg-dark px-3 py-2.5 text-text-primary placeholder:text-text-muted focus:border-accent-blue focus:outline-none focus:ring-1 focus:ring-accent-blue"
                placeholder="VD: Neon Observatory"
              />
            </div>
            <div className="sm:col-span-1">
              <label
                htmlFor="leader-name"
                className="mb-1.5 block text-sm font-medium text-text-secondary"
              >
                Bang Chủ (Leader)
              </label>
              <input
                id="leader-name"
                value={team.leaderName}
                onChange={(e) => setTeam((t) => ({ ...t, leaderName: e.target.value }))}
                className="w-full rounded-lg border border-border-dark bg-bg-dark px-3 py-2.5 text-text-primary placeholder:text-text-muted focus:border-accent-blue focus:outline-none focus:ring-1 focus:ring-accent-blue"
                placeholder="Họ tên bang chủ"
              />
            </div>
          </div>

          <div className="mt-8">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-base font-bold text-text-primary">Thành Viên Tham Gia</h2>
              <button
                type="button"
                onClick={addMember}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-accent-green/40 bg-accent-green/10 px-3 py-2 text-xs font-semibold text-accent-green transition hover:bg-accent-green/20"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
                  <path d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H5v3H2v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                </svg>
                Thêm thành viên
              </button>
            </div>
            <ul className="space-y-3">
              {team.members.map((member, i) => (
                <li
                  key={i}
                  className="flex items-center gap-3 rounded-lg border border-border-dark bg-bg-dark/80 px-3 py-2.5 transition hover:border-border-dark hover:bg-bg-card-hover/30"
                >
                  <span className="flex h-9 min-w-[2.25rem] shrink-0 items-center justify-center rounded-md bg-bg-card-hover font-mono text-sm font-bold tabular-nums text-accent-purple">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <input
                    value={member}
                    onChange={(e) => updateMember(i, e.target.value)}
                    className="min-w-0 flex-1 border-0 bg-transparent py-1 text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-0"
                    placeholder={`Thành viên ${String(i + 1).padStart(2, "0")}`}
                  />
                  <button
                    type="button"
                    onClick={() => removeMember(i)}
                    className="shrink-0 rounded-md p-2 text-text-muted transition hover:bg-accent-red/15 hover:text-accent-red"
                    aria-label={`Xóa thành viên ${String(i + 1).padStart(2, "0")}`}
                  >
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <label className="mt-8 flex cursor-pointer items-start gap-3 rounded-lg border border-border-dark bg-bg-dark/40 p-4">
            <input
              type="checkbox"
              name="terms"
              defaultChecked={false}
              className="mt-1 h-4 w-4 shrink-0 rounded border-border-dark bg-bg-dark text-accent-blue focus:ring-accent-blue"
            />
            <span className="text-sm leading-relaxed text-text-secondary">
              Tôi đồng ý với các điều khoản và quy định của giải đấu, bao gồm độ tuổi thành viên và định dạng
              tài liệu đội.
            </span>
          </label>

          {message && (
            <p
              className={`mt-6 text-sm ${message.type === "ok" ? "text-accent-green" : "text-accent-red"}`}
            >
              {message.text}
            </p>
          )}

          <div className="mt-8 flex justify-end border-t border-border-dark pt-6">
            <button
              type="submit"
              disabled={saving}
              className="min-w-[200px] rounded-lg bg-gradient-to-r from-accent-orange to-accent-red px-6 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-accent-orange/25 transition hover:opacity-95 disabled:opacity-50"
            >
              {saving ? "Đang lưu…" : "Đăng ký ngay"}
            </button>
          </div>
        </form>
      </div>

      {/* Image cropper modal */}
      {cropFile && (
        <ImageCropper
          file={cropFile}
          aspect={1}
          onCrop={handleCropComplete}
          onCancel={() => setCropFile(null)}
        />
      )}
    </div>
  );
}
