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
        className:
          "border-vermilion/30 bg-vermilion/10 text-vermilion shadow-[0_0_20px_-6px_rgba(181,56,42,0.3)]",
      };
    case "draft":
      return {
        label: "Sắp tới",
        className:
          "border-jade-light/30 bg-jade-light/10 text-jade-light shadow-[0_0_20px_-6px_rgba(64,145,108,0.25)]",
      };
    case "completed":
      return {
        label: "Đã hoàn thành",
        className: "border-stone-gray/20 bg-stone-gray/5 text-stone-gray",
      };
    default:
      return {
        label: status,
        className: "border-stone-gray/20 bg-stone-gray/5 text-stone-gray",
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

  return (
    <div className="relative min-h-screen bg-bg-primary pb-20 pt-20">
      {/* Wuxia background — misty mountains golden hour (tournament ground) */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-[0.22]" aria-hidden>
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url(https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1920&q=80)" }}
        />
      </div>
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-bg-primary/90 via-bg-primary/70 to-bg-primary/95"
        aria-hidden
      />
      {/* Atmosphere glow */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,rgba(184,147,78,0.04),transparent_50%),radial-gradient(ellipse_50%_40%_at_80%_80%,rgba(45,106,79,0.03),transparent_50%)]"
        aria-hidden
      />

      <div className="relative mx-auto max-w-7xl px-4">
        {/* ═══ Hero — Double-Bezel Card ═══ */}
        <section className="relative overflow-hidden rounded-[2rem] border border-gold-primary/15 bg-ink-surface p-[1.5px] shadow-[0_0_60px_-20px_rgba(184,147,78,0.1)]">
          {/* Inner core */}
          <div className="relative rounded-[calc(2rem-2px)] bg-gradient-to-br from-ink-surface via-ink-dark to-ink-surface p-8 md:p-12">
            <div
              className="pointer-events-none absolute inset-0 rounded-[calc(2rem-2px)] bg-[radial-gradient(ellipse_at_top_right,rgba(184,147,78,0.06),transparent_50%)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.03)]"
              aria-hidden
            />

            <div className="relative">
              {/* Eyebrow */}
              <p className="mb-3 text-center font-display text-[10px] font-semibold uppercase tracking-[0.3em] text-gold-primary md:text-left">
                Võ Đài Danh Vọng
              </p>

              <div className="flex flex-col items-center gap-8 md:flex-row md:items-end md:justify-between">
                <div className="text-center md:text-left">
                  <h1 className="font-display text-4xl font-bold text-mist-white text-gold-glow md:text-5xl lg:text-6xl">
                    Danh Sách Sự Kiện
                  </h1>
                  <p className="mt-3 max-w-xl font-heading text-lg text-mist-gray">
                    Theo dõi các giải đấu GVG — lịch thi đấu, giải thưởng và kết quả.
                  </p>
                </div>

                {/* Filter placeholder */}
                <div className="flex w-full shrink-0 flex-col gap-2 md:w-auto md:min-w-[260px]">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-gray">
                    Lọc theo
                  </span>
                  <div className="flex cursor-not-allowed items-center justify-between rounded-full border border-gold-primary/10 bg-bg-muted/60 px-5 py-3 text-sm text-text-primary">
                    <span>Tất cả trạng thái</span>
                    <svg className="h-4 w-4 text-stone-gray" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
                      <path
                        fillRule="evenodd"
                        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {events.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-gold-primary/15 bg-ink-surface/50 p-16 text-center">
            <p className="font-heading text-lg text-stone-gray">Chưa có sự kiện nào.</p>
          </div>
        ) : (
          <>
            {/* ═══ Featured Event ═══ */}
            {featured && (
              <section className="mt-10">
                <div className="group relative overflow-hidden rounded-[2rem] border border-gold-primary/20 bg-ink-surface p-[1.5px] shadow-[0_0_60px_-15px_rgba(184,147,78,0.2)] transition hover:border-gold-primary/35 hover:shadow-[0_0_80px_-15px_rgba(184,147,78,0.3)]">
                  <div className="relative rounded-[calc(2rem-2px)] bg-gradient-to-br from-ink-surface via-ink-dark to-ink-surface shadow-[inset_0_1px_1px_rgba(255,255,255,0.03)]">
                    {/* Image-side gradient overlay */}
                    <div
                      className="pointer-events-none absolute inset-0 z-10 rounded-[calc(2rem-2px)] bg-[linear-gradient(105deg,transparent_0%,rgba(10,13,20,0.2)_35%,rgba(10,13,20,0.92)_65%,#0a0d14_100%)] md:bg-[linear-gradient(90deg,transparent_0%,rgba(10,13,20,0.15)_40%,rgba(10,13,20,0.88)_70%,#0a0d14_100%)]"
                      aria-hidden
                    />

                    <div className="relative grid md:grid-cols-[1.1fr_1fr]">
                      <div className="relative aspect-[16/10] min-h-[220px] w-full md:aspect-auto md:min-h-[340px]">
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
                            className="absolute inset-0 bg-gradient-to-br from-gold-primary/15 via-ink-dark to-jade/15"
                            aria-hidden
                          />
                        )}
                      </div>

                      <div className="relative z-20 flex flex-col justify-center gap-5 p-6 md:p-10 lg:p-12">
                        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-vermilion/30 bg-vermilion/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-vermilion shadow-[0_0_24px_-6px_rgba(181,56,42,0.35)]">
                          <span className="h-1.5 w-1.5 rounded-full bg-vermilion shadow-[0_0_6px_rgba(181,56,42,0.8)]" />
                          Đang diễn ra
                        </span>

                        <h2 className="font-display text-2xl font-bold leading-tight text-mist-white md:text-3xl lg:text-4xl">
                          {featured.name}
                        </h2>

                        <dl className="space-y-4 text-sm">
                          <div>
                            <dt className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-gray">
                              Tổng giải thưởng
                            </dt>
                            <dd className="mt-1 font-display font-semibold text-gold-light">
                              {featured.prizes || "—"}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-gray">
                              Địa điểm
                            </dt>
                            <dd className="mt-1 text-mist-gray">Đông Anh — Khu vực thi đấu chính</dd>
                          </div>
                        </dl>

                        <Link
                          href={`/events/${featured._id}`}
                          className="group inline-flex w-fit items-center gap-3 rounded-full bg-gold-primary px-7 py-3.5 text-sm font-bold uppercase tracking-[0.1em] text-ink-black shadow-[0_0_40px_-8px_rgba(184,147,78,0.35)] transition hover:bg-gold-light hover:shadow-[0_0_56px_-8px_rgba(184,147,78,0.5)] active:scale-[0.98]"
                        >
                          XEM TRỰC TIẾP
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink-black/15 transition group-hover:translate-x-0.5 group-hover:-translate-y-px group-hover:scale-105">
                            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                              <path d="M6 4l4 4-4 4" />
                            </svg>
                          </span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* ═══ Event Grid ═══ */}
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {gridEvents.map((event) => {
                const badge = statusBadge(event.status);
                const cta = cardActionLabel(event.status);
                return (
                  <li key={event._id}>
                    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-gold-primary/10 bg-ink-surface shadow-[0_0_40px_-15px_rgba(0,0,0,0.4)] transition-all duration-500 hover:border-gold-primary/25 hover:shadow-[0_0_60px_-15px_rgba(184,147,78,0.15)]">
                      <Link
                        href={`/events/${event._id}`}
                        className="relative block aspect-[16/9] w-full overflow-hidden bg-ink-dark"
                      >
                        {event.image ? (
                          <Image
                            src={event.image}
                            alt=""
                            fill
                            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                          />
                        ) : (
                          <div
                            className="absolute inset-0 bg-gradient-to-br from-gold-primary/15 via-ink-dark to-jade/10"
                            aria-hidden
                          />
                        )}
                        <div className="absolute left-3 top-3">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                      </Link>

                      <div className="flex flex-1 flex-col p-5">
                        <h2 className="line-clamp-2 font-heading text-lg font-semibold text-mist-white transition-colors group-hover:text-gold-pale">
                          <Link href={`/events/${event._id}`}>{event.name}</Link>
                        </h2>
                        <p className="mt-2 text-xs text-stone-gray">
                          {event.updatedAt ? `Cập nhật: ${event.updatedAt}` : "Ngày sắp công bố"}
                        </p>

                        <div className="mt-4 rounded-2xl border border-gold-primary/8 bg-ink-dark/50 px-3 py-2">
                          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-stone-gray">
                            Giải thưởng
                          </p>
                          <p className="mt-0.5 line-clamp-2 font-display text-sm font-semibold text-gold-light">
                            {event.prizes || "—"}
                          </p>
                        </div>

                        <p className="mt-3 line-clamp-2 text-xs text-stone-gray">
                          {preview(event.description) || "Đông Anh — Chi tiết trên trang sự kiện."}
                        </p>

                        <div className="mt-5 flex flex-1 flex-col justify-end pt-2">
                          <Link
                            href={`/events/${event._id}`}
                            className={`inline-flex w-full items-center justify-center rounded-full border px-4 py-2.5 text-center text-xs font-bold uppercase tracking-[0.12em] transition active:scale-[0.98] ${
                              event.status === "draft"
                                ? "border-jade-light/30 bg-jade-light/8 text-jade-light hover:border-jade-light/50 hover:bg-jade-light/15"
                                : event.status === "active"
                                  ? "border-vermilion/25 bg-vermilion/8 text-vermilion hover:border-vermilion/45 hover:bg-vermilion/15"
                                  : "border-stone-gray/15 bg-ink-dark text-stone-gray hover:border-stone-gray/30 hover:text-mist-gray"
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
