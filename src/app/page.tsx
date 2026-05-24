import Link from "next/link";
import MountainDivider from "@/components/atmosphere/MountainDivider";

const HERO_VIDEO = "/hero-video.mp4";

export default function HomePage() {
  return (
    <>
      {/* ═══ Hero: Jianghu Entrance ═══ */}
      <section className="relative -mt-16 min-h-[100dvh] overflow-hidden">
        {/* Video — sharp, no blur */}
        <video
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
        >
          <source src={HERO_VIDEO} type="video/mp4" />
        </video>

        {/* Subtle gradient — only at bottom for text readability */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent via-40% to-bg-primary/95"
          aria-hidden
        />

        {/* Content — bottom-center */}
        <div className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-end px-4 pb-16 text-center sm:pb-20 sm:px-8">
          {/* Vermillion seal stamp badge */}
          <div
            className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-vermilion/30 bg-white-card/90 px-4 py-1.5 shadow-[0_4px_20px_-8px_rgba(181,56,42,0.15)]"
            style={{ animationDelay: "0.1s" }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-vermilion" />
            <span className="font-display text-[11px] font-semibold uppercase tracking-[0.25em] text-vermilion">
              GVG TOURNAMENT
            </span>
          </div>

          {/* Hero title */}
          <h1
            className="animate-fade-up mt-4 max-w-3xl font-display text-3xl font-bold leading-[1.15] text-gold-glow sm:text-4xl md:text-5xl"
            style={{ animationDelay: "0.25s", color: "#1c1915" }}
          >
            Bước Vào{" "}
            <span className="text-gold-dark">Thế Giới Giang Hồ</span>
          </h1>

          {/* Subtitle */}
          <p
            className="animate-fade-up mt-3 max-w-xl font-heading text-lg text-ink-secondary sm:text-xl"
            style={{ animationDelay: "0.4s" }}
          >
            Nền tảng quản lý giải đấu GVG — nơi các bang hội tranh tài và khẳng định vị thế
          </p>

          {/* CTA Buttons */}
          <div
            className="animate-fade-up mt-8 flex flex-wrap items-center justify-center gap-4"
            style={{ animationDelay: "0.55s" }}
          >
            <Link
              href="/dang-ky"
              className="group relative inline-flex items-center gap-3 rounded-full bg-gold-primary px-7 py-3.5 text-sm font-bold uppercase tracking-[0.1em] text-white shadow-[0_4px_24px_-6px_rgba(184,147,78,0.4)] transition hover:bg-gold-light hover:shadow-[0_8px_32px_-4px_rgba(184,147,78,0.5)] active:scale-[0.98]"
            >
              Đăng Ký Ngay
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 transition group-hover:translate-x-0.5 group-hover:-translate-y-px group-hover:scale-105">
                <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 4l4 4-4 4" />
                </svg>
              </span>
            </Link>

            <Link
              href="/events"
              className="group relative inline-flex items-center gap-3 rounded-full border border-gold-primary/30 bg-white-card/90 px-7 py-3.5 text-sm font-bold uppercase tracking-[0.1em] text-gold-dark transition hover:border-gold-primary/60 hover:bg-white-card hover:text-gold-primary active:scale-[0.98]"
            >
              Xem Sự Kiện
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-gold-primary/20 bg-gold-primary/5 transition group-hover:translate-x-0.5 group-hover:-translate-y-px group-hover:scale-105">
                <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 4l4 4-4 4" />
                </svg>
              </span>
            </Link>
          </div>

          {/* Scroll-down indicator */}
          <div
            className="animate-fade-in mt-12 flex flex-col items-center gap-2 text-ink-muted"
            style={{ animationDelay: "0.9s" }}
          >
            <span className="font-display text-[9px] uppercase tracking-[0.3em]">Khám Phá</span>
            <svg
              className="h-5 w-5 animate-qi-pulse"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10 3v14M5 12l5 5 5-5" />
            </svg>
          </div>
        </div>
      </section>

      {/* ═══ Mountain Silhouette Transition ═══ */}
      <MountainDivider variant="both" className="relative -mt-32 h-48" />

      {/* ═══ Features Section ═══ */}
      <section className="relative bg-parchment-light px-4 py-28 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-7xl">
          <div className="text-center">
            <span className="inline-flex rounded-full border border-gold-primary/20 bg-gold-primary/5 px-3 py-1 font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-primary">
              Võ Đài Danh Vọng
            </span>
          </div>

          <h2 className="mt-5 text-center font-display text-3xl font-bold text-ink-primary sm:text-4xl">
            Hành Trình Chinh Phục
          </h2>

          <div className="mx-auto mt-3 h-px w-32 bg-gradient-to-r from-transparent via-gold-primary/30 to-transparent" />

          <p className="mx-auto mt-5 max-w-2xl text-center text-ink-secondary">
            Từ đăng ký tham gia đến khoảnh khắc vinh quang — mỗi bước đi đều được khắc ghi
            trong cổ tịch võ lâm.
          </p>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature, i) => (
              <FeatureCard key={i} {...feature} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══ Bottom Mountain Transition ═══ */}
      <MountainDivider variant="far" className="h-40" />
    </>
  );
}

type Feature = {
  icon: React.ReactNode;
  title: string;
  description: string;
  accent: "gold" | "jade" | "vermilion";
};

const FEATURES: Feature[] = [
  {
    icon: <SwordIcon />,
    title: "Đăng Ký Bang Hội",
    description:
      "Tạo dấu ấn cho bang hội của bạn trên võ đài. Đăng ký nhanh chóng và nhận lịch thi đấu ngay khi được duyệt.",
    accent: "gold",
  },
  {
    icon: <ScrollIcon />,
    title: "Bảng Xếp Hạng",
    description:
      "Theo dõi thứ hạng của mọi bang hội qua hệ thống tính điểm minh bạch, cập nhật theo từng tuần giải.",
    accent: "jade",
  },
  {
    icon: <TempleIcon />,
    title: "Sự Kiện & Giải Đấu",
    description:
      "Khám phá lịch thi đấu, thể thức, giải thưởng và kết quả của tất cả các kỳ GVG trong năm.",
    accent: "vermilion",
  },
];

function FeatureCard({ icon, title, description, accent, index }: Feature & { index: number }) {
  const borders = {
    gold: "border-gold-primary/12 hover:border-gold-primary/35",
    jade: "border-jade/10 hover:border-jade/30",
    vermilion: "border-vermilion/10 hover:border-vermilion/30",
  };

  const glows = {
    gold: "shadow-[0_4px_24px_-12px_rgba(184,147,78,0.12)] hover:shadow-[0_8px_40px_-10px_rgba(184,147,78,0.2)]",
    jade: "shadow-[0_4px_24px_-12px_rgba(45,106,79,0.1)] hover:shadow-[0_8px_40px_-10px_rgba(45,106,79,0.18)]",
    vermilion: "shadow-[0_4px_24px_-12px_rgba(181,56,42,0.08)] hover:shadow-[0_8px_40px_-10px_rgba(181,56,42,0.15)]",
  };

  return (
    <article
      className={`group relative overflow-hidden rounded-3xl border bg-white-card p-6 transition-all duration-500 sm:p-8 ${borders[accent]} ${glows[accent]}`}
    >
      <div className="relative">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-gold-primary/8 bg-parchment text-gold-primary transition-colors group-hover:border-gold-primary/20 group-hover:text-gold-dark">
          {icon}
        </div>
        <h3 className="font-heading text-xl font-semibold text-ink-primary">{title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{description}</p>
      </div>
    </article>
  );
}

function SwordIcon() {
  return (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 3l3 3-12 12-3-3L18 3z" />
      <line x1="6" y1="18" x2="3" y2="21" />
      <line x1="12" y1="6" x2="9" y2="9" />
    </svg>
  );
}

function ScrollIcon() {
  return (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <line x1="10" y1="9" x2="8" y2="9" />
    </svg>
  );
}

function TempleIcon() {
  return (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 21h18" />
      <path d="M12 3l-9 7h18l-9-7z" />
      <path d="M7 10v11" />
      <path d="M17 10v11" />
      <path d="M12 10v11" />
      <line x1="9" y1="14" x2="15" y2="14" />
    </svg>
  );
}
