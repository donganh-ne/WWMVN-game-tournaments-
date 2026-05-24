import Image from "next/image";
import Link from "next/link";
import dbConnect from "@/lib/mongodb";
import Event from "@/models/Event";
import Team from "@/models/Team";
import type { Types } from "mongoose";

export const dynamic = "force-dynamic";

type LeanTeam = {
  _id: Types.ObjectId;
  name: string;
  leaderName: string;
  image: string;
};

type LeanEvent = {
  _id: Types.ObjectId;
  name: string;
  image: string;
  status: string;
  createdAt?: Date;
  teams: Array<{
    teamId: Types.ObjectId;
    points: number;
    wins: number;
    losses: number;
    rank: number;
  }>;
};

function teamIdKey(id: Types.ObjectId | string): string {
  return typeof id === "string" ? id : id.toString();
}

function buildRecentForm(teamId: Types.ObjectId, eventsNewestFirst: LeanEvent[]): ("W" | "L")[] {
  const out: ("W" | "L")[] = [];
  for (const ev of eventsNewestFirst) {
    if (out.length >= 5) break;
    const row = ev.teams.find((t) => teamIdKey(t.teamId) === teamIdKey(teamId));
    if (!row) continue;
    if (row.wins > row.losses) out.push("W");
    else if (row.losses > row.wins) out.push("L");
  }
  return out;
}

function rankAccent(rank: number): string {
  if (rank === 1) return "text-gold-dark";
  if (rank === 2) return "text-ink-secondary";
  if (rank === 3) return "text-gold-dark/70";
  return "text-ink-muted";
}

function weekUpdateLabel(): string {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const days = Math.floor((now.getTime() - start.getTime()) / 86400000);
  const week = Math.min(53, Math.max(1, Math.ceil((days + start.getDay() + 1) / 7)));
  return `TUẦN ${week}`;
}

export default async function RankingPage() {
  await dbConnect();

  const [teamsRaw, eventsRaw] = await Promise.all([
    Team.find({}).lean<LeanTeam[]>(),
    Event.find({}).sort({ createdAt: -1 }).lean<LeanEvent[]>(),
  ]);

  const stats = new Map<string, { points: number; wins: number; losses: number }>();
  for (const t of teamsRaw) {
    stats.set(teamIdKey(t._id), { points: 0, wins: 0, losses: 0 });
  }

  for (const ev of eventsRaw) {
    for (const row of ev.teams) {
      const key = teamIdKey(row.teamId);
      const cur = stats.get(key);
      if (!cur) continue;
      cur.points += row.points;
      cur.wins += row.wins;
      cur.losses += row.losses;
    }
  }

  const ranked = teamsRaw
    .map((team) => {
      const s = stats.get(teamIdKey(team._id)) ?? { points: 0, wins: 0, losses: 0 };
      return {
        team,
        totalPoints: s.points,
        wins: s.wins,
        losses: s.losses,
      };
    })
    .sort((a, b) => b.totalPoints - a.totalPoints);

  const totalPointsPool = ranked.reduce((sum, r) => sum + r.totalPoints, 0);
  const recentEvents = eventsRaw.slice(0, 8);

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Wuxia background — ancient temple hall (ranking hall) */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-[0.20]" aria-hidden>
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url(https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=1920&q=80)" }}
        />
      </div>
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-bg-primary/92 via-bg-primary/70 to-bg-primary/95"
        aria-hidden
      />
      {/* Top bar */}
      <div className="border-b border-gold-primary/10 bg-gradient-to-r from-ink-surface via-ink-elevated/40 to-ink-surface py-2.5">
        <p className="text-center font-display text-[10px] font-semibold uppercase tracking-[0.3em] text-gold-primary">
          BẢNG XẾP HẠNG VÕ LÂM
        </p>
      </div>

      {/* ═══ Hero ═══ */}
      <section className="relative overflow-hidden border-b border-gold-primary/8 bg-gradient-to-br from-ink-dark via-ink-surface/20 to-ink-dark px-4 py-12 sm:px-6 lg:px-8">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-30%,rgba(184,147,78,0.08),transparent_55%)]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_80%_60%,rgba(45,106,79,0.05),transparent_50%)]"
          aria-hidden
        />

        <div className="relative mx-auto max-w-6xl text-center">
          <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-gold-primary/20 bg-gold-primary/5 px-3 py-1 font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-primary shadow-[0_0_6px_rgba(184,147,78,0.5)]" />
            Cập nhật {weekUpdateLabel()}
          </span>

          <h1 className="font-display text-3xl font-bold text-mist-white text-gold-glow sm:text-4xl md:text-5xl">
            Bảng Xếp Hạng Sức Mạnh
          </h1>

          <p className="mx-auto mt-4 max-w-2xl font-heading text-lg text-mist-gray">
            Xếp hạng phong độ của các bang hội dựa trên kết quả thi đấu — minh bạch và công bằng.
          </p>
        </div>
      </section>

      {/* ═══ Content ═══ */}
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_320px] lg:px-8">
        {/* ── Main Table ── */}
        <div className="min-w-0 space-y-6">
          <div className="overflow-hidden rounded-3xl border border-gold-primary/10 bg-ink-surface shadow-[0_0_60px_-20px_rgba(0,0,0,0.5)]">
            <div className="border-b border-gold-primary/8 px-6 py-5">
              <h2 className="font-heading text-lg font-semibold text-mist-white">Bảng xếp hạng</h2>
              <p className="text-sm text-stone-gray">Điểm tích lũy từ mọi giải đấu</p>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden">
              {ranked.length === 0 && (
                <p className="px-6 py-10 text-center text-stone-gray">Chưa có bang hội nào.</p>
              )}
              <ul className="divide-y divide-gold-primary/5">
                {ranked.map((row, index) => {
                  const rank = index + 1;
                  const form = buildRecentForm(row.team._id, eventsRaw);
                  const accent = rankAccent(rank);

                  return (
                    <li key={teamIdKey(row.team._id)} className="space-y-3 px-4 py-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border border-gold-primary/10 bg-ink-dark text-xs font-bold ${accent}`}
                          >
                            {rank}
                          </span>
                        </div>
                        <div className="text-right text-xs tabular-nums text-mist-gray">
                          <span className="text-jade-light">{row.wins}W</span>
                          <span className="mx-1 text-stone-gray">/</span>
                          <span className="text-vermilion">{row.losses}L</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        {row.team.image ? (
                          <Image
                            src={row.team.image}
                            alt=""
                            width={40}
                            height={40}
                            className="h-10 w-10 shrink-0 rounded-full border border-gold-primary/15 object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-primary/10 bg-ink-dark text-sm font-bold text-gold-primary">
                            {(row.team.name || "?").charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-mist-white">
                            {row.team.name || "—"}
                          </p>
                          <p className="truncate text-xs text-stone-gray">
                            {row.team.leaderName ? `Bang chủ: ${row.team.leaderName}` : "Guild Việt Nam"}
                          </p>
                        </div>
                        <p className={`text-right text-sm font-bold tabular-nums ${accent}`}>
                          {row.totalPoints}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {form.length > 0 ? (
                          form.map((ch, i) => (
                            <span
                              key={`${teamIdKey(row.team._id)}-f-m-${i}`}
                              className={
                                ch === "W"
                                  ? "inline-flex min-w-[1.5rem] items-center justify-center rounded-full border border-jade-light/30 bg-jade-light/10 px-1.5 py-0.5 text-[10px] font-bold text-jade-light"
                                  : "inline-flex min-w-[1.5rem] items-center justify-center rounded-full border border-vermilion/25 bg-vermilion/10 px-1.5 py-0.5 text-[10px] font-bold text-vermilion"
                              }
                            >
                              {ch}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-stone-gray">—</span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Desktop table */}
            <div className="hidden md:block">
              <table className="w-full table-fixed text-left text-sm">
                <thead>
                  <tr className="border-b border-gold-primary/8 bg-ink-elevated/30 text-xs uppercase tracking-[0.12em] text-stone-gray">
                    <th className="w-20 px-4 py-3 font-medium">Hạng</th>
                    <th className="px-4 py-3 font-medium">Bang hội</th>
                    <th className="w-28 px-4 py-3 text-right font-medium lg:w-36">Điểm</th>
                    <th className="w-28 px-4 py-3 text-right font-medium lg:w-36">W / L</th>
                    <th className="w-40 px-4 py-3 font-medium lg:w-44">Phong độ</th>
                  </tr>
                </thead>
                <tbody>
                  {ranked.map((row, index) => {
                    const rank = index + 1;
                    const accent = rankAccent(rank);
                    const form = buildRecentForm(row.team._id, eventsRaw);

                    return (
                      <tr
                        key={teamIdKey(row.team._id)}
                        className="border-b border-gold-primary/5 transition-colors even:bg-parchment/30 hover:bg-gold-primary/[0.03]"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border border-gold-primary/10 bg-ink-dark text-xs font-bold ${accent}`}
                            >
                              {rank}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {row.team.image ? (
                              <Image
                                src={row.team.image}
                                alt=""
                                width={40}
                                height={40}
                                className="h-10 w-10 shrink-0 rounded-full border border-gold-primary/10 object-cover"
                              />
                            ) : (
                              <div
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-primary/10 bg-ink-dark text-sm font-bold ${
                                  rank <= 3 ? accent : "text-gold-primary"
                                }`}
                              >
                                {(row.team.name || "?").charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-mist-white">
                                {row.team.name || "—"}
                              </p>
                              <p className="truncate text-xs text-stone-gray">
                                {row.team.leaderName
                                  ? `Bang chủ: ${row.team.leaderName}`
                                  : "Guild Việt Nam"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className={`px-4 py-3 text-right font-bold tabular-nums ${accent}`}>
                          {row.totalPoints}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-mist-gray">
                          <span className="text-jade-light">{row.wins}W</span>
                          <span className="mx-1 text-stone-gray">/</span>
                          <span className="text-vermilion">{row.losses}L</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {form.length > 0 ? (
                              form.map((ch, i) => (
                                <span
                                  key={`${teamIdKey(row.team._id)}-f-${i}`}
                                  className={
                                    ch === "W"
                                      ? "inline-flex min-w-[1.5rem] items-center justify-center rounded-full border border-jade-light/30 bg-jade-light/10 px-1.5 py-0.5 text-[10px] font-bold text-jade-light"
                                      : "inline-flex min-w-[1.5rem] items-center justify-center rounded-full border border-vermilion/25 bg-vermilion/10 px-1.5 py-0.5 text-[10px] font-bold text-vermilion"
                                  }
                                >
                                  {ch}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-stone-gray">—</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {ranked.length === 0 && (
                <p className="px-6 py-10 text-center text-stone-gray">Chưa có bang hội nào.</p>
              )}
            </div>
          </div>

          {/* Recent events */}
          <section className="rounded-3xl border border-gold-primary/8 bg-ink-surface p-6 shadow-[0_0_40px_-15px_rgba(0,0,0,0.3)]">
            <h2 className="font-heading text-lg font-semibold text-mist-white">Sự kiện gần đây</h2>
            <p className="mb-4 text-sm text-stone-gray">Cập nhật và xem chi tiết giải đấu</p>
            <ul className="space-y-1">
              {recentEvents.map((ev) => (
                <li key={teamIdKey(ev._id)}>
                  <Link
                    href={`/events/${teamIdKey(ev._id)}`}
                    className="flex items-center justify-between gap-3 rounded-full border border-transparent px-4 py-2.5 text-sm transition-colors hover:border-gold-primary/10 hover:bg-gold-primary/[0.03]"
                  >
                    <span className="min-w-0 truncate font-medium text-mist-white">{ev.name}</span>
                    <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-jade-light">
                      {ev.status}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {recentEvents.length === 0 && (
              <p className="text-sm text-stone-gray">Chưa có sự kiện nào.</p>
            )}
          </section>
        </div>

        {/* ── Sidebar ── */}
        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          {/* Power distribution */}
          <div className="rounded-3xl border border-gold-primary/10 bg-ink-surface p-5 shadow-[0_0_40px_-15px_rgba(0,0,0,0.3)]">
            <h3 className="font-heading text-sm font-semibold uppercase tracking-[0.12em] text-mist-gray">
              Sức mạnh bang hội
            </h3>
            <p className="mt-1 text-xs text-stone-gray">Phần trăm điểm trên tổng điểm toàn giải</p>
            <ul className="mt-5 space-y-4">
              {ranked.slice(0, 8).map((row, index) => {
                const pct =
                  totalPointsPool > 0
                    ? Math.round((row.totalPoints / totalPointsPool) * 1000) / 10
                    : 0;
                return (
                  <li key={teamIdKey(row.team._id)}>
                    <div className="mb-1.5 flex justify-between text-xs">
                      <span className="truncate font-medium text-mist-white">
                        {index + 1}. {row.team.name || "Bang hội"}
                      </span>
                      <span className="shrink-0 tabular-nums text-gold-primary">{pct}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-ink-dark">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-gold-dark via-gold-primary to-gold-light"
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
            {ranked.length === 0 && (
              <p className="mt-4 text-sm text-stone-gray">Không có dữ liệu.</p>
            )}
          </div>

          {/* About ranking */}
        </aside>
      </div>
    </div>
  );
}
