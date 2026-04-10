"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

export default function AdminCreateEventPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const role = session?.user?.role;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [prizes, setPrizes] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  useEffect(() => {
    if (!imageFile) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      let image = "";
      if (imageFile) {
        const fd = new FormData();
        fd.append("file", imageFile);
        const up = await fetch("/api/upload", {
          method: "POST",
          credentials: "include",
          body: fd,
        });
        const upData = await up.json();
        if (!up.ok) throw new Error(upData.error || "Upload ảnh thất bại");
        image = upData.url || "";
      }

      const res = await fetch("/api/events", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, image, description, prizes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Tạo sự kiện thất bại");

      const id = data._id;
      router.push(`/admin/events/${id}/manage`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi");
    } finally {
      setSubmitting(false);
    }
  }

  if (status === "loading" || (status === "authenticated" && role !== "admin" && role !== "root")) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-bg-dark px-4 py-8">
        <div className="mx-auto max-w-2xl animate-pulse space-y-4">
          <div className="h-10 w-48 rounded bg-bg-card" />
          <div className="h-96 rounded-xl border border-border-dark bg-bg-card" />
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") return null;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-bg-dark px-4 py-8">
      <div className="mx-auto max-w-2xl">
        <Link href="/admin" className="text-sm text-accent-blue hover:underline">
          ← Admin
        </Link>
        <h1 className="mt-2 font-heading text-2xl font-bold text-text-primary">Tạo sự kiện</h1>
        <p className="mt-1 text-sm text-text-secondary">Thêm giải đấu mới — sau khi lưu bạn sẽ vào trang quản lý.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6 rounded-xl border border-border-dark bg-bg-card p-6">
          {error && (
            <div className="rounded-lg border border-accent-red/40 bg-accent-red/10 px-4 py-3 text-sm text-accent-red">
              {error}
            </div>
          )}

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-text-secondary">Tên sự kiện *</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-lg border border-border-dark bg-bg-dark px-3 py-2.5 text-text-primary outline-none focus:border-accent-blue"
              placeholder="VD: Giải Dong Anh Mùa 1"
            />
          </label>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-text-secondary">Ảnh bìa</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
              className="text-sm text-text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-accent-purple/20 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-accent-purple"
            />
            {preview && (
              <div className="mt-2 overflow-hidden rounded-lg border border-border-dark">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt="" className="max-h-48 w-full object-cover" />
              </div>
            )}
          </div>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-text-secondary">Mô tả</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              className="resize-y rounded-lg border border-border-dark bg-bg-dark px-3 py-2.5 text-text-primary outline-none focus:border-accent-cyan"
              placeholder="Luật, lịch trình, địa điểm..."
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-text-secondary">Giải thưởng</span>
            <textarea
              value={prizes}
              onChange={(e) => setPrizes(e.target.value)}
              rows={4}
              className="resize-y rounded-lg border border-border-dark bg-bg-dark px-3 py-2.5 text-text-primary outline-none focus:border-accent-green"
              placeholder="Mô tả giải thưởng..."
            />
          </label>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-accent-blue px-5 py-2.5 font-medium text-white transition-colors hover:bg-accent-blue/90 disabled:opacity-50"
            >
              {submitting ? "Đang tạo..." : "Tạo sự kiện"}
            </button>
            <Link
              href="/admin"
              className="rounded-lg border border-border-dark px-5 py-2.5 text-text-secondary transition-colors hover:bg-bg-card-hover hover:text-text-primary"
            >
              Hủy
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
