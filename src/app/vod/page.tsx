import Image from "next/image";
import dbConnect from "@/lib/mongodb";
import Vod from "@/models/Vod";
import { VodUploadActions } from "@/components/vod/VodUploadForm";
import { VodActions } from "@/components/vod/VodActions";
import { extractYoutubeVideoId, youtubeMaxresThumbnail } from "@/lib/youtube";

export const dynamic = "force-dynamic";

type VodLean = {
  _id: string;
  title: string;
  thumbnail: string;
  youtubeUrl: string;
  createdAt?: Date;
  uploadedBy?: { _id: string; username?: string } | null;
};

const CATEGORY_STYLES = [
  "border-accent-cyan/40 bg-accent-cyan/15 text-accent-cyan",
  "border-accent-purple/40 bg-accent-purple/15 text-accent-purple",
  "border-accent-blue/40 bg-accent-blue/15 text-accent-blue",
  "border-accent-green/40 bg-accent-green/15 text-accent-green",
  "border-accent-orange/40 bg-accent-orange/15 text-accent-orange",
  "border-accent-red/40 bg-accent-red/15 text-accent-red",
] as const;

const CATEGORY_LABELS = [
  "Technical Insight",
  "Rulebook",
  "Recap",
  "Grand Final",
  "Player Spotlight",
  "Developer Talk",
] as const;

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function categoryForVod(id: string, title: string): { label: string; className: string } {
  const t = title.toLowerCase();
  if (/\b(final|grand|championship)\b/.test(t))
    return { label: "Grand Final", className: CATEGORY_STYLES[3] };
  if (/\b(recap|highlight|summary)\b/.test(t)) return { label: "Recap", className: CATEGORY_STYLES[2] };
  if (/\b(rule|rules|regulation)\b/.test(t)) return { label: "Rulebook", className: CATEGORY_STYLES[1] };
  if (/\b(player|spotlight|interview)\b/.test(t))
    return { label: "Player Spotlight", className: CATEGORY_STYLES[4] };
  if (/\b(dev|developer|patch|update)\b/.test(t))
    return { label: "Developer Talk", className: CATEGORY_STYLES[5] };
  if (/\b(tech|analysis|insight|breakdown)\b/.test(t))
    return { label: "Technical Insight", className: CATEGORY_STYLES[0] };
  const idx = hashString(id) % CATEGORY_LABELS.length;
  return { label: CATEGORY_LABELS[idx], className: CATEGORY_STYLES[idx % CATEGORY_STYLES.length] };
}

function pseudoDuration(id: string): string {
  const h = hashString(id);
  const m = 8 + (h % 52);
  const s = 10 + (h % 49);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function vodDescription(_title: string, uploader: string | null | undefined): string {
  const base =
    "Full session replay in crisp quality. Follow the arc of the match, key fights, and decisive calls — then jump to YouTube for chapters and timestamps.";
  if (uploader) return `${base} Uploaded by ${uploader}.`;
  return base;
}

function cardThumbnail(thumbnail: string, youtubeUrl: string): string {
  const trimmed = thumbnail?.trim();
  if (trimmed) return trimmed;
  const id = extractYoutubeVideoId(youtubeUrl);
  if (id) return youtubeMaxresThumbnail(id);
  return "";
}

function formatDate(d?: Date) {
  if (!d) return "—";
  try {
    return new Intl.DateTimeFormat("vi-VN", {
      dateStyle: "medium",
    }).format(new Date(d));
  } catch {
    return "—";
  }
}

export default async function VodPage() {
  await dbConnect();
  const raw = await Vod.find()
    .sort({ createdAt: -1 })
    .populate("uploadedBy", "username")
    .lean()
    .exec();

  const uploadedByIdString = (doc: VodLean["uploadedBy"]): string => {
    if (!doc || typeof doc !== "object") return "";
    const id = (doc as { _id?: unknown })._id;
    return id != null ? String(id) : "";
  };

  const vods = raw as unknown as VodLean[];

  return (
    <div className="min-h-screen bg-bg-dark pt-16">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 text-sm font-semibold uppercase tracking-[0.2em] text-accent-cyan">
              Archive
            </p>
            <h1 className="text-3xl font-black tracking-tight text-text-primary sm:text-4xl">
              VOD - NEON OBSERVATORY
            </h1>
            <p className="mt-2 max-w-2xl text-text-secondary">
              Replays and highlights from Dong Anh Esports. Watch full matches and clutch moments on
              YouTube.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <VodUploadActions />
          </div>
        </div>

        {vods.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border-dark bg-bg-card/50 px-6 py-16 text-center">
            <p className="text-text-secondary">No VODs yet. Check back soon.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-6">
            {vods.map((vod) => {
              const thumb = cardThumbnail(vod.thumbnail, vod.youtubeUrl);
              const uploader =
                vod.uploadedBy && typeof vod.uploadedBy === "object"
                  ? vod.uploadedBy.username
                  : null;
              const category = categoryForVod(vod._id.toString(), vod.title);
              const duration = pseudoDuration(vod._id.toString());

              return (
                <li
                  key={vod._id.toString()}
                  className="group overflow-hidden rounded-xl border border-border-dark bg-bg-card shadow-[0_0_40px_-12px_rgba(56,189,248,0.15)] transition hover:border-accent-blue/35 hover:bg-bg-card-hover hover:shadow-[0_0_48px_-8px_rgba(56,189,248,0.22)]"
                >
                  <div className="flex flex-col gap-0 md:flex-row">
                    <a
                      href={vod.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative aspect-video w-full shrink-0 overflow-hidden bg-bg-dark md:aspect-auto md:w-[min(100%,380px)] md:min-h-[220px] lg:w-[420px]"
                    >
                      {thumb ? (
                        <Image
                          src={thumb}
                          alt=""
                          fill
                          className="object-cover transition duration-500 group-hover:scale-[1.03]"
                          sizes="(max-width: 768px) 100vw, 420px"
                          unoptimized
                        />
                      ) : (
                        <div className="flex h-full min-h-[200px] items-center justify-center bg-gradient-to-br from-bg-card via-bg-dark to-bg-card text-text-muted md:min-h-[220px]">
                          No thumbnail
                        </div>
                      )}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-bg-dark/50 via-transparent to-transparent" />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg-dark/80 via-transparent to-bg-dark/20" />

                      <span className="absolute left-3 top-3 rounded-md border border-white/10 bg-bg-dark/85 px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-text-primary shadow-lg backdrop-blur-sm">
                        {duration}
                      </span>

                      <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white/30 bg-bg-dark/55 text-white shadow-[0_0_24px_rgba(56,189,248,0.45)] backdrop-blur-sm transition group-hover:scale-110 group-hover:border-accent-cyan/60 group-hover:text-accent-cyan group-hover:shadow-[0_0_32px_rgba(34,211,238,0.5)]">
                        <svg className="ml-1 h-9 w-9" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </span>
                    </a>

                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-5 sm:p-6 md:py-6">
                      <div className="min-w-0 space-y-3">
                        <span
                          className={`inline-flex w-fit rounded-md border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${category.className}`}
                        >
                          {category.label}
                        </span>
                        <h2 className="text-xl font-bold leading-snug text-text-primary sm:text-2xl">
                          {vod.title}
                        </h2>
                        <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
                          {vodDescription(vod.title, uploader ?? null)}
                        </p>
                        <p className="text-sm text-text-muted">{formatDate(vod.createdAt)}</p>
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border-dark/80 pt-4 md:border-t-0 md:pt-0">
                        <VodActions
                          vodId={vod._id.toString()}
                          initialTitle={vod.title}
                          initialYoutubeUrl={vod.youtubeUrl}
                          initialThumbnail={vod.thumbnail ?? ""}
                          uploadedById={uploadedByIdString(vod.uploadedBy)}
                        />
                        <a
                          href={vod.youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-accent-red to-accent-orange px-5 py-2.5 text-sm font-bold uppercase tracking-[0.15em] text-white shadow-[0_0_20px_-4px_rgba(248,113,113,0.5)] transition hover:brightness-110"
                        >
                          WATCH NOW
                          <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </a>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
