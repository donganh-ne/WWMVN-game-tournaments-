"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type VodActionsProps = {
  vodId: string;
  initialTitle: string;
  initialYoutubeUrl: string;
  initialThumbnail: string;
  uploadedById: string;
};

function canManageVod(
  userId: string | undefined,
  role: string | undefined,
  ownerId: string
): boolean {
  if (!userId) return false;
  if (userId === ownerId) return true;
  return role === "admin" || role === "root";
}

export function VodActions({
  vodId,
  initialTitle,
  initialYoutubeUrl,
  initialThumbnail,
  uploadedById,
}: VodActionsProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [title, setTitle] = useState(initialTitle);
  const [youtubeUrl, setYoutubeUrl] = useState(initialYoutubeUrl);
  const [thumbnail, setThumbnail] = useState(initialThumbnail);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const user = session?.user;
  const allowed =
    status === "authenticated" &&
    canManageVod(user?.id, user?.role, uploadedById);

  useEffect(() => {
    if (editOpen) {
      setTitle(initialTitle);
      setYoutubeUrl(initialYoutubeUrl);
      setThumbnail(initialThumbnail);
      setMessage(null);
    }
  }, [editOpen, initialTitle, initialYoutubeUrl, initialThumbnail]);

  if (status === "loading" || !allowed) return null;

  async function handlePatch(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/vods/${encodeURIComponent(vodId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          youtubeUrl: youtubeUrl.trim(),
          thumbnail: thumbnail.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage({ type: "err", text: (data as { error?: string }).error || "Update failed" });
        return;
      }
      setEditOpen(false);
      router.refresh();
    } catch {
      setMessage({ type: "err", text: "Network error" });
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this VOD? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/vods/${encodeURIComponent(vodId)}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        window.alert((data as { error?: string }).error || "Delete failed");
        return;
      }
      router.refresh();
    } catch {
      window.alert("Network error");
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setEditOpen(true)}
          className="rounded-lg border border-border-dark px-3 py-2 text-xs font-semibold uppercase tracking-wide text-accent-cyan transition hover:bg-bg-card-hover hover:border-accent-cyan/40"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={handleDelete}
          className="rounded-lg border border-accent-red/40 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-accent-red transition hover:bg-accent-red/10"
        >
          Delete
        </button>
      </div>

      {editOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vod-edit-title"
        >
          <div className="w-full max-w-lg rounded-xl border border-border-dark bg-bg-card p-6 shadow-2xl">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2 id="vod-edit-title" className="text-lg font-bold text-text-primary">
                  Edit VOD
                </h2>
                <p className="text-sm text-text-muted">Update title, link, or thumbnail.</p>
              </div>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="rounded-lg p-1 text-text-muted hover:bg-bg-card-hover hover:text-text-primary"
                aria-label="Close"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handlePatch} className="flex flex-col gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text-secondary">Title</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-text-primary placeholder:text-text-muted focus:border-accent-blue focus:outline-none focus:ring-1 focus:ring-accent-blue"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-secondary">YouTube URL</label>
                <input
                  required
                  type="url"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  className="w-full rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-text-primary placeholder:text-text-muted focus:border-accent-blue focus:outline-none focus:ring-1 focus:ring-accent-blue"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text-secondary">
                  Thumbnail URL <span className="text-text-muted">(optional)</span>
                </label>
                <input
                  type="url"
                  value={thumbnail}
                  onChange={(e) => setThumbnail(e.target.value)}
                  className="w-full rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-text-primary placeholder:text-text-muted focus:border-accent-blue focus:outline-none focus:ring-1 focus:ring-accent-blue"
                />
              </div>

              {message && (
                <p
                  className={
                    message.type === "ok" ? "text-sm text-accent-green" : "text-sm text-accent-red"
                  }
                >
                  {message.text}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="rounded-lg border border-border-dark px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-card-hover hover:text-text-primary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-accent-blue px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-blue/90 disabled:opacity-50"
                >
                  {loading ? "Saving…" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
