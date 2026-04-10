import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dong Anh Esports – Nền tảng thi đấu hàng đầu",
  description: "Nền tảng quản lý và theo dõi giải đấu esports Đông Anh – nơi các guild tranh tài, ghi danh lịch sử.",
};

export default function HomePage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-bg-dark">
      {/* === Animated background layers === */}
      <div className="pointer-events-none absolute inset-0">
        {/* Deep radial glow – top */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,rgba(59,130,246,0.22),transparent_60%)]" />
        {/* Side accent glows */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_50%_at_0%_60%,rgba(139,92,246,0.18),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_50%_at_100%_40%,rgba(6,182,212,0.14),transparent_50%)]" />
        {/* Bottom vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_40%_at_50%_110%,rgba(0,0,0,0.7),transparent_60%)]" />
      </div>

      {/* === Grid overlay === */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />

      {/* === Floating orbs === */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute rounded-full opacity-20"
          style={{
            width: 600,
            height: 600,
            top: "-15%",
            left: "-10%",
            background: "radial-gradient(circle, rgba(59,130,246,0.5) 0%, transparent 70%)",
            animation: "floatOrb1 18s ease-in-out infinite",
          }}
        />
        <div
          className="absolute rounded-full opacity-15"
          style={{
            width: 500,
            height: 500,
            bottom: "-20%",
            right: "-8%",
            background: "radial-gradient(circle, rgba(139,92,246,0.6) 0%, transparent 70%)",
            animation: "floatOrb2 22s ease-in-out infinite",
          }}
        />
        <div
          className="absolute rounded-full opacity-10"
          style={{
            width: 350,
            height: 350,
            top: "40%",
            left: "55%",
            background: "radial-gradient(circle, rgba(6,182,212,0.7) 0%, transparent 70%)",
            animation: "floatOrb3 15s ease-in-out infinite",
          }}
        />
      </div>

      {/* === Main content === */}
      <div className="relative z-10 mx-auto max-w-5xl px-6 text-center">
        {/* Badge */}
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-accent-blue/30 bg-accent-blue/10 px-4 py-1.5 backdrop-blur-sm">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-cyan opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-cyan" />
          </span>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-cyan">
            Mùa giải 2025 đang diễn ra
          </span>
        </div>

        {/* Headline */}
        <h1 className="mb-6 text-5xl font-black leading-[1.05] tracking-tight sm:text-7xl lg:text-8xl">
          <span className="block text-text-primary">DONG ANH</span>
          <span
            className="block bg-gradient-to-r from-accent-blue via-accent-cyan to-accent-purple bg-clip-text text-transparent"
            style={{
              filter: "drop-shadow(0 0 40px rgba(59,130,246,0.4))",
            }}
          >
            ESPORTS
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mx-auto mb-12 max-w-2xl text-lg leading-relaxed text-text-secondary sm:text-xl">
          Nền tảng thi đấu và quản lý giải đấu hàng đầu —{" "}
          <span className="text-text-primary">nơi các guild tranh tài, ghi danh lịch sử.</span>
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/ranking"
            id="cta-ranking"
            className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-r from-accent-blue to-accent-cyan px-8 py-4 text-sm font-bold uppercase tracking-[0.15em] text-white shadow-[0_0_40px_rgba(59,130,246,0.4)] transition-all duration-300 hover:scale-105 hover:shadow-[0_0_60px_rgba(59,130,246,0.6)]"
          >
            <span className="relative z-10 flex items-center gap-2">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              Bảng Xếp Hạng
            </span>
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-500 group-hover:translate-x-full" />
          </Link>

          <Link
            href="/events"
            id="cta-events"
            className="group inline-flex items-center gap-2.5 rounded-xl border border-border-dark bg-bg-card/60 px-8 py-4 text-sm font-bold uppercase tracking-[0.15em] text-text-primary backdrop-blur-sm transition-all duration-300 hover:border-accent-purple/50 hover:bg-bg-card-hover hover:shadow-[0_0_30px_rgba(139,92,246,0.2)]"
          >
            <svg className="h-4 w-4 text-accent-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Sự Kiện
          </Link>

          <Link
            href="/vod"
            id="cta-vod"
            className="group inline-flex items-center gap-2.5 rounded-xl border border-border-dark bg-bg-card/60 px-8 py-4 text-sm font-bold uppercase tracking-[0.15em] text-text-primary backdrop-blur-sm transition-all duration-300 hover:border-accent-cyan/50 hover:bg-bg-card-hover hover:shadow-[0_0_30px_rgba(6,182,212,0.2)]"
          >
            <svg className="h-4 w-4 text-accent-cyan" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            VOD
          </Link>
        </div>

        {/* Divider line */}
        <div className="mx-auto mt-20 h-px max-w-xs bg-gradient-to-r from-transparent via-border-dark to-transparent" />

        {/* Scroll hint */}
        <p className="mt-6 text-xs font-medium uppercase tracking-[0.3em] text-text-muted">
          Dong Anh Esports · 2025
        </p>
      </div>

      {/* Keyframe animations inline via style tag */}
      <style>{`
        @keyframes floatOrb1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(40px, -30px) scale(1.05); }
          66% { transform: translate(-20px, 20px) scale(0.97); }
        }
        @keyframes floatOrb2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          40% { transform: translate(-50px, 30px) scale(1.08); }
          70% { transform: translate(30px, -15px) scale(0.95); }
        }
        @keyframes floatOrb3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(20px, -40px) scale(1.1); }
        }
      `}</style>
    </div>
  );
}
