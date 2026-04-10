import Image from "next/image";
import Link from "next/link";
import dbConnect from "@/lib/mongodb";
import Event from "@/models/Event";

export const dynamic = "force-dynamic";

type EventListItem = {
  _id: string;
  name: string;
  image: string;
  description: string;
  prizes: string;
  status: "draft" | "active" | "completed";
  updatedAt: string;
  createdAt: string;
};

function statusBadge(status: EventListItem["status"]) {
  switch (status) {
    case "active":
      return {
        label: "Đang diễn ra",
        className: "bg-accent-green/15 text-accent-green border-accent-green/50 shadow-[0_0_20px_-4px_rgba(16,185,129,0.5)]",
      };
    case "draft":
      return {
        label: "Sắp tới",
        className: "bg-accent-blue/15 text-accent-blue border-accent-blue/50 shadow-[0_0_16px_-4px_rgba(59,130,246,0.45)]",
      };
    case "completed":
      return {
        label: "Đã hoàn thành",
        className: "bg-bg-dark text-text-muted border-border-dark",
      };
    default:
      return {
        label: status,
        className: "bg-bg-dark text-text-muted border-border-dark",
      };
  }
}

function formatDate(v: unknown): string {
  if (!v) return "";
  const d = v instanceof Date ? v : new Date(String(v));
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function cardActionLabel(status: EventListItem["status"]) {
  switch (status) {
    case "draft":
      return "ĐĂNG KÝ NGAY";
    case "active":
      return "XEM CHI TIẾT";
    case "completed":
      return "XEM KẾT QUẢ";
    default:
      return "XEM CHI TIẾT";
  }
}

function preview(text: string, max = 140) {
  const t = text.trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max).trim()}…`;
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export default async function EventsPage() {
  await dbConnect();
  const docs = await Event.find({}).sort({ updatedAt: -1 }).lean();

  const events: EventListItem[] = docs.map((doc) => {
    const d = doc as Record<string, unknown>;
    return {
      _id: String(d._id),
      name: typeof d.name === "string" ? d.name : "",
      image: typeof d.image === "string" ? d.image : "",
      description: typeof d.description === "string" ? d.description : "",
      prizes: typeof d.prizes === "string" ? d.prizes : "",
      status:
        d.status === "draft" || d.status === "active" || d.status === "completed"
          ? d.status
          : "draft",
      updatedAt: formatDate(d.updatedAt),
      createdAt: formatDate(d.createdAt),
    };
  });

  const featured = events.find((e) => e.status === "active") ?? null;
  const gridEvents = featured
    ? events.filter((e) => e._id !== featured._id)
    : events;

  let seasonStart = "";
  let seasonEnd = "";
  if (docs.length > 0) {
    let minCreated: Date | null = null;
    let maxUpdated: Date | null = null;
    for (const raw of docs) {
      const row = raw as Record<string, unknown>;
      const c = row.createdAt;
      const u = row.updatedAt;
      const cd = c instanceof Date ? c : c ? new Date(String(c)) : null;
      const ud = u instanceof Date ? u : u ? new Date(String(u)) : null;
      if (cd && !Number.isNaN(cd.getTime()) && (!minCreated || cd < minCreated)) minCreated = cd;
      if (ud && !Number.isNaN(ud.getTime()) && (!maxUpdated || ud > maxUpdated)) maxUpdated = ud;
    }
    if (minCreated) seasonStart = formatDate(minCreated);
    if (maxUpdated) seasonEnd = formatDate(maxUpdated);
  }

  return (
    <div className="relative min-h-screen pb-20 pt-22">
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(139,92,246,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.04)_1px,transparent_1px)] bg-[size:40px_40px] opacity-90"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(139,92,246,0.22),transparent_55%)]"
        aria-hidden
      />

      <div className="relative mx-auto max-w-7xl px-4">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-2xl border border-border-dark bg-gradient-to-br from-bg-card via-bg-dark to-bg-card shadow-[0_0_60px_-20px_rgba(139,92,246,0.35)]">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(6,182,212,0.12),transparent_50%)]"
            aria-hidden
          />
          <div className="relative px-6 py-10 md:px-10 md:py-14">
            <p className="mb-3 text-center font-mono text-[10px] font-bold uppercase tracking-[0.35em] text-accent-cyan md:text-left">
              KINETIC APEX EVENTS
            </p>
            <div className="flex flex-col items-center gap-8 md:flex-row md:items-end md:justify-between">
              <div className="text-center md:text-left">
                <h1 className="bg-gradient-to-r from-text-primary via-accent-cyan to-accent-purple bg-clip-text text-4xl font-black uppercase tracking-tight text-transparent drop-shadow-[0_0_30px_rgba(6,182,212,0.35)] md:text-5xl lg:text-6xl">
                  DANH SÁCH SỰ KIỆN
                </h1>
                <p className="mt-3 max-w-xl text-sm text-text-secondary">
                  Theo dõi các giải đấu esports Đông Anh — lịch thi đấu, giải thưởng và kết quả.
                </p>
              </div>
              <div className="flex w-full shrink-0 flex-col gap-2 md:w-auto md:min-w-[280px]">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                  Lọc theo
                </span>
                <div className="flex cursor-not-allowed items-center justify-between rounded-lg border border-border-dark bg-bg-dark/80 px-4 py-3 text-sm text-text-primary backdrop-blur-sm">
                  <span>Tất cả trạng thái</span>
                  <ChevronDownIcon className="h-5 w-5 text-text-muted" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {events.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-accent-purple/30 bg-bg-card/50 p-16 text-center backdrop-blur-sm">
            <p className="text-text-muted">Chưa có sự kiện nào.</p>
          </div>
        ) : (
          <>
            {/* Featured — first active event */}
            {featured && (
              <section className="mt-10">
                <div className="relative overflow-hidden rounded-2xl border border-accent-green/30 bg-bg-card shadow-[0_0_50px_-12px_rgba(16,185,129,0.35)]">
                  <div
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(105deg,transparent_0%,rgba(10,10,15,0.2)_35%,rgba(10,10,15,0.92)_65%,#0a0a0f_100%)] md:bg-[linear-gradient(90deg,transparent_0%,rgba(10,10,15,0.15)_40%,rgba(10,10,15,0.88)_70%,#0a0a0f_100%)]"
                    aria-hidden
                  />
                  <div className="relative grid md:grid-cols-[1.1fr_1fr]">
                    <div className="relative aspect-[16/10] min-h-[220px] w-full md:aspect-auto md:min-h-[320px]">
                      {featured.image ? (
                        <Image
                          src={featured.image}
                          alt=""
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 100vw, 55vw"
                          priority
                        />
                      ) : (
                        <div
                          className="absolute inset-0 bg-gradient-to-br from-accent-purple/40 via-bg-dark to-accent-cyan/30"
                          aria-hidden
                        />
                      )}
                    </div>
                    <div className="flex flex-col justify-center gap-5 p-6 md:p-10 lg:p-12">
                      <span className="inline-flex w-fit items-center rounded-full border border-accent-green/50 bg-accent-green/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-accent-green shadow-[0_0_24px_-6px_rgba(16,185,129,0.6)]">
                        Đang diễn ra
                      </span>
                      <h2 className="text-2xl font-black uppercase leading-tight tracking-tight text-text-primary md:text-3xl lg:text-4xl">
                        {featured.name}
                      </h2>
                      <dl className="space-y-4 text-sm">
                        <div>
                          <dt className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                            Tổng giải thưởng
                          </dt>
                          <dd className="mt-1 font-semibold text-accent-orange">
                            {featured.prizes || "—"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                            Địa điểm
                          </dt>
                          <dd className="mt-1 text-text-secondary">Đông Anh — Khu vực thi đấu chính</dd>
                        </div>
                      </dl>
                      <Link
                        href={`/events/${featured._id}`}
                        className="inline-flex w-fit items-center justify-center rounded-lg bg-accent-green px-8 py-3.5 text-sm font-black uppercase tracking-widest text-bg-dark shadow-[0_0_28px_-4px_rgba(16,185,129,0.65)] transition hover:bg-accent-green/90 hover:shadow-[0_0_36px_-2px_rgba(16,185,129,0.75)]"
                      >
                        XEM TRỰC TIẾP
                      </Link>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Grid */}
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {gridEvents.map((event) => {
                const badge = statusBadge(event.status);
                const cta = cardActionLabel(event.status);
                return (
                  <li key={event._id}>
                    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border-dark bg-bg-card shadow-[0_8px_32px_-12px_rgba(0,0,0,0.6)] transition-all duration-300 hover:border-accent-purple/45 hover:bg-bg-card-hover hover:shadow-[0_12px_40px_-8px_rgba(139,92,246,0.2)]">
                      <Link href={`/events/${event._id}`} className="relative block aspect-[16/9] w-full overflow-hidden bg-bg-dark">
                        {event.image ? (
                          <Image
                            src={event.image}
                            alt=""
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                          />
                        ) : (
                          <div
                            className="absolute inset-0 bg-gradient-to-br from-accent-purple/30 via-bg-dark to-accent-blue/25"
                            aria-hidden
                          />
                        )}
                        <div className="absolute left-3 top-3">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                      </Link>
                      <div className="flex flex-1 flex-col p-5">
                        <h2 className="line-clamp-2 text-lg font-bold text-text-primary group-hover:text-accent-cyan">
                          <Link href={`/events/${event._id}`}>{event.name}</Link>
                        </h2>
                        <p className="mt-2 text-xs text-text-muted">
                          {event.updatedAt ? `Cập nhật: ${event.updatedAt}` : "Ngày sắp công bố"}
                        </p>
                        <div className="mt-4 rounded-lg border border-border-dark bg-bg-dark/50 px-3 py-2">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                            Giải thưởng
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-sm font-semibold text-accent-orange">
                            {event.prizes || "—"}
                          </p>
                        </div>
                        <p className="mt-3 line-clamp-2 text-xs text-text-secondary">
                          {preview(event.description) || "Đông Anh — Chi tiết trên trang sự kiện."}
                        </p>
                        <div className="mt-5 flex flex-1 flex-col justify-end pt-2">
                          <Link
                            href={`/events/${event._id}`}
                            className={`inline-flex w-full items-center justify-center rounded-lg border px-4 py-2.5 text-center text-xs font-black uppercase tracking-widest transition ${
                              event.status === "draft"
                                ? "border-accent-blue/50 bg-accent-blue/10 text-accent-blue hover:bg-accent-blue/20"
                                : event.status === "active"
                                  ? "border-accent-green/50 bg-accent-green/10 text-accent-green hover:bg-accent-green/20"
                                  : "border-border-dark bg-bg-dark text-text-secondary hover:border-text-muted hover:text-text-primary"
                            }`}
                          >
                            {cta}
                          </Link>
                        </div>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
