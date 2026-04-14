import Link from "next/link";
const HERO_VIDEO = "http://yysls-build-na.fp.ps.easebar.com/file/69ccc4a729de9e8c031f8ab6LjLNbD2B03";

export default function HomePage() {
  return (
    <section className="relative -mt-16 min-h-screen overflow-hidden">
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

      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/50 to-black/70" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(59,130,246,0.3),transparent_50%)]" />

      <div className="relative z-10 flex min-h-screen items-end px-4 pb-12 pt-24 sm:px-8 sm:pb-16">
        <div className="mx-auto w-full max-w-6xl">
          <p className="inline-flex rounded-full border border-white/30 bg-white/10 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/85 backdrop-blur-sm">
            DONG ANH ESPORTS
          </p>

          <h1 className="mt-5 max-w-3xl text-4xl font-bold tracking-tight text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.65)] sm:text-5xl md:text-6xl">
            MAIN PAGE CINEMATIC
            <span className="mt-2 block text-2xl font-medium text-white/90 sm:text-3xl">
              Video nền toàn màn hình
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
            Trang chủ mới đã được chuyển sang phong cách cinematic với background video full màn hình theo mẫu bạn gửi.
            Bạn có thể vào BXH để xem bảng xếp hạng chi tiết.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/bxh"
              className="inline-flex items-center justify-center rounded-md border border-accent-cyan/40 bg-accent-cyan/20 px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white transition hover:border-accent-cyan hover:bg-accent-cyan/30"
            >
              Vào BXH
            </Link>
            <Link
              href="/events"
              className="inline-flex items-center justify-center rounded-md border border-white/35 bg-black/25 px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white transition hover:border-white/60 hover:bg-black/40"
            >
              Xem Sự Kiện
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
