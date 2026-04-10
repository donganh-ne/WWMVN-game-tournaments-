"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function VodUploadForm({
  onSuccess,
  onCancel,
}: {
  onSuccess?: () => void;
  onCancel?: () => void;
}) {
  const { data: session } = useSession();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!session?.user) {
      setMessage({ type: "err", text: "You must be logged in to upload." });
      return;
    }
    setMessage(null);
    setLoading(true);
    try {
      const res = await fetch("/api/vods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          youtubeUrl: youtubeUrl.trim(),
          thumbnail: thumbnail.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage({ type: "err", text: (data as { error?: string }).error || "Upload failed" });
        return;
      }
      setMessage({ type: "ok", text: "VOD added successfully." });
      setTitle("");
      setYoutubeUrl("");
      setThumbnail("");
      router.refresh();
      onSuccess?.();
    } catch {
      setMessage({ type: "err", text: "Network error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-text-secondary">Title</label>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-text-primary placeholder:text-text-muted focus:border-accent-blue focus:outline-none focus:ring-1 focus:ring-accent-blue"
          placeholder="Match highlight — Neon Observatory"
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
          placeholder="https://www.youtube.com/watch?v=..."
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
          placeholder="Override default YouTube thumbnail"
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
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-border-dark px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-card-hover hover:text-text-primary"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-accent-blue px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-blue/90 disabled:opacity-50"
        >
          {loading ? "Saving…" : "Submit"}
        </button>
      </div>
    </form>
  );
}

/** Logged-in users: button + modal with upload form. */
export function VodUploadActions() {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);

  if (status === "loading") return null;
  if (!session?.user) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg bg-gradient-to-r from-accent-purple to-accent-blue px-5 py-2.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-accent-purple/20 transition hover:opacity-95"
      >
        Upload VOD
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vod-upload-title"
        >
          <div className="w-full max-w-lg rounded-xl border border-border-dark bg-bg-card p-6 shadow-2xl">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2 id="vod-upload-title" className="text-lg font-bold text-text-primary">
                  Upload VOD
                </h2>
                <p className="text-sm text-text-muted">Add a YouTube link to the archive.</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-text-muted hover:bg-bg-card-hover hover:text-text-primary"
                aria-label="Close"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <VodUploadForm onSuccess={() => setOpen(false)} onCancel={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
