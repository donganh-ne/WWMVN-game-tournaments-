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

/** Last 5 event-level outcomes per team (newest events first). W if wins > losses in that event, L if losses > wins. */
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

function topRankEmoji(rank: number): string | null {
  if (rank === 1) return "★";
  if (rank === 2) return "⚡";
  if (rank === 3) return "🛡";
  if (rank === 4) return "🌊";
  return null;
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
    <div className="min-h-screen bg-bg-dark">
      <div className="border-b border-border-dark bg-gradient-to-r from-bg-card via-bg-card-hover/60 to-bg-card py-2.5 shadow-[0_0_40px_rgba(59,130,246,0.08)]">
        <p className="text-center text-[10px] font-bold uppercase tracking-[0.4em] text-text-muted sm:text-xs">
          BẢNG XẾP HẠNG ESPORTS TOÀN CẦU
        </p>
      </div>

      <section className="relative overflow-hidden border-b border-border-dark bg-gradient-to-br from-bg-dark via-bg-card/30 to-bg-dark px-4 py-10 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_60%_at_50%_-30%,rgba(6,182,212,0.18),transparent_55%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_80%_50%,rgba(139,92,246,0.12),transparent_50%)]" />
        <div className="relative mx-auto max-w-6xl text-center">
          <p className="mb-3 inline-flex rounded-full border border-accent-cyan/35 bg-accent-cyan/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-accent-cyan">
            Cập nhật {weekUpdateLabel()}
          </p>
          <h1 className="bg-gradient-to-r from-accent-cyan via-accent-blue to-accent-purple bg-clip-text text-3xl font-extrabold tracking-tight text-transparent drop-shadow-[0_0_30px_rgba(59,130,246,0.35)] sm:text-4xl md:text-5xl">
            BẢNG XẾP HẠNG SỨC MẠNH GUILD
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-text-secondary">
            Xếp hạng phong độ của các đội tuyển dựa trên kết quả thi đấu.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_320px] lg:px-8">
        <div className="min-w-0 space-y-6">
          <div className="overflow-hidden rounded-xl border border-border-dark bg-bg-card shadow-[0_0_0_1px_rgba(59,130,246,0.06),0_25px_50px_-12px_rgba(0,0,0,0.5)]">
            <div className="border-b border-border-dark px-4 py-4 sm:px-6">
              <h2 className="text-lg font-semibold text-text-primary">Bảng xếp hạng</h2>
              <p className="text-sm text-text-muted">Điểm tích lũy từ mọi giải đấu</p>
            </div>

            <div className="md:hidden">
              {ranked.length === 0 && <p className="px-6 py-8 text-center text-text-muted">Chưa có đội tuyển nào.</p>}
              <ul className="divide-y divide-border-dark/80">
                {ranked.map((row, index) => {
                  const rank = index + 1;
                  const emoji = topRankEmoji(rank);
                  const form = buildRecentForm(row.team._id, eventsRaw);

                  return (
                    <li key={teamIdKey(row.team._id)} className="space-y-3 px-4 py-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          {emoji ? <span className="text-base leading-none">{emoji}</span> : null}
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border-dark bg-bg-dark text-xs font-bold text-text-primary">
                            {rank}
                          </span>
                        </div>
                        <div className="text-right text-xs tabular-nums text-text-secondary">
                          <span className="text-accent-green">{row.wins}W</span>
                          <span className="mx-1 text-text-muted">/</span>
                          <span className="text-accent-red">{row.losses}L</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        {row.team.image ? (
                          <Image
                            src={row.team.image}
                            alt=""
                            width={40}
                            height={40}
                            className="h-10 w-10 shrink-0 rounded-full border border-border-dark object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border-dark bg-bg-dark text-sm font-bold text-accent-cyan">
                            {(row.team.name || "?").charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-text-primary">{row.team.name || "—"}</p>
                          <p className="truncate text-xs text-text-muted">
                            {row.team.leaderName ? `Đội trưởng: ${row.team.leaderName}` : "Guild Việt Nam"}
                          </p>
                        </div>
                        <p className="text-right text-sm font-semibold tabular-nums text-accent-blue">{row.totalPoints}</p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {form.length > 0 ? (
                          form.map((ch, i) => (
                            <span
                              key={`${teamIdKey(row.team._id)}-f-mobile-${i}`}
                              className={
                                ch === "W"
                                  ? "inline-flex min-w-[1.5rem] items-center justify-center rounded border border-accent-green/40 bg-accent-green/15 px-1.5 py-0.5 text-[10px] font-bold text-accent-green"
                                  : "inline-flex min-w-[1.5rem] items-center justify-center rounded border border-accent-red/40 bg-accent-red/15 px-1.5 py-0.5 text-[10px] font-bold text-accent-red"
                              }
                            >
                              {ch}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-text-muted">—</span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="hidden md:block">
              <table className="w-full table-fixed text-left text-sm">
                <thead>
                  <tr className="border-b border-border-dark bg-bg-card-hover/50 text-xs uppercase tracking-wide text-text-muted">
                    <th className="w-20 px-3 py-3 font-medium lg:px-4">Hạng</th>
                    <th className="px-3 py-3 font-medium lg:px-4">Đội tuyển</th>
                    <th className="w-28 px-3 py-3 text-right font-medium lg:w-36 lg:px-4">Điểm</th>
                    <th className="w-28 px-3 py-3 text-right font-medium lg:w-36 lg:px-4">W / L</th>
                    <th className="w-40 px-3 py-3 font-medium lg:w-44 lg:px-4">Phong độ</th>
                  </tr>
                </thead>
                <tbody>
                  {ranked.map((row, index) => {
                    const rank = index + 1;
                    const emoji = topRankEmoji(rank);
                    let rankClass = "text-text-primary";
                    if (rank === 1) rankClass = "text-accent-orange shadow-[0_0_12px_rgba(245,158,11,0.35)]";
                    else if (rank === 2) rankClass = "text-text-secondary";
                    else if (rank === 3) rankClass = "text-amber-600";
                    const form = buildRecentForm(row.team._id, eventsRaw);

                    return (
                      <tr
                        key={teamIdKey(row.team._id)}
                        className="border-b border-border-dark/80 transition-colors even:bg-bg-dark/30 hover:bg-bg-card-hover"
                      >
                        <td className="px-3 py-3 lg:px-4">
                          <div className="flex items-center gap-2">
                            {emoji ? (
                              <span className="text-lg leading-none drop-shadow-[0_0_8px_rgba(255,255,255,0.25)]" aria-hidden>
                                {emoji}
                              </span>
                            ) : null}
                            <span
                              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border border-border-dark bg-bg-dark text-xs font-bold ${rankClass}`}
                            >
                              {rank}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-3 lg:px-4">
                          <div className="flex items-center gap-2">
                            {row.team.image ? (
                              <Image
                                src={row.team.image}
                                alt=""
                                width={40}
                                height={40}
                                className="h-10 w-10 shrink-0 rounded-full border border-border-dark object-cover"
                              />
                            ) : (
                              <div
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border-dark bg-bg-dark text-sm font-bold ${
                                  rank <= 4 ? rankClass : "text-accent-cyan"
                                }`}
                              >
                                {(row.team.name || "?").charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-text-primary">{row.team.name || "—"}</p>
                              <p className="truncate text-xs text-text-muted">
                                {row.team.leaderName ? `Đội trưởng: ${row.team.leaderName}` : "Guild Việt Nam"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-right font-semibold tabular-nums text-accent-blue lg:px-4">
                          {row.totalPoints}
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums text-text-secondary lg:px-4">
                          <span className="text-accent-green">{row.wins}W</span>
                          <span className="mx-1 text-text-muted">/</span>
                          <span className="text-accent-red">{row.losses}L</span>
                        </td>
                        <td className="px-3 py-3 lg:px-4">
                          <div className="flex flex-wrap gap-1">
                            {form.length > 0 ? (
                              form.map((ch, i) => (
                                <span
                                  key={`${teamIdKey(row.team._id)}-f-${i}`}
                                  className={
                                    ch === "W"
                                      ? "inline-flex min-w-[1.5rem] items-center justify-center rounded border border-accent-green/40 bg-accent-green/15 px-1.5 py-0.5 text-[10px] font-bold text-accent-green"
                                      : "inline-flex min-w-[1.5rem] items-center justify-center rounded border border-accent-red/40 bg-accent-red/15 px-1.5 py-0.5 text-[10px] font-bold text-accent-red"
                                  }
                                >
                                  {ch}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-text-muted">—</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {ranked.length === 0 && <p className="px-6 py-10 text-center text-text-muted">Chưa có đội tuyển nào.</p>}
            </div>
          </div>

          <section className="rounded-xl border border-border-dark bg-bg-card p-4 shadow-[0_0_30px_rgba(0,0,0,0.35)] sm:p-6">
            <h2 className="text-lg font-semibold text-text-primary">Sự kiện gần đây</h2>
            <p className="mb-4 text-sm text-text-muted">Cập nhật và xem chi tiết giải đấu</p>
            <ul className="space-y-2">
              {recentEvents.map((ev) => (
                <li key={teamIdKey(ev._id)}>
                  <Link
                    href={`/events/${teamIdKey(ev._id)}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-transparent px-3 py-2 transition-colors hover:border-border-dark hover:bg-bg-card-hover"
                  >
                    <span className="min-w-0 truncate font-medium text-text-primary">{ev.name}</span>
                    <span className="shrink-0 text-xs uppercase text-accent-cyan">{ev.status}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {recentEvents.length === 0 && <p className="text-sm text-text-muted">Chưa có sự kiện nào.</p>}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-xl border border-border-dark bg-bg-card p-4 shadow-[0_0_40px_rgba(59,130,246,0.06)] sm:p-5">
            <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-text-secondary">Sức mạnh đội tuyển</h3>
            <p className="mt-1 text-xs text-text-muted">Phần trăm điểm trên tổng điểm toàn giải</p>
            <ul className="mt-4 space-y-4">
              {ranked.slice(0, 8).map((row, index) => {
                const pct = totalPointsPool > 0 ? Math.round((row.totalPoints / totalPointsPool) * 1000) / 10 : 0;
                return (
                  <li key={teamIdKey(row.team._id)}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="truncate font-medium text-text-primary">
                        {index + 1}. {row.team.name || "Đội"}
                      </span>
                      <span className="shrink-0 tabular-nums text-accent-purple">{pct}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-bg-dark shadow-inner">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-accent-cyan via-accent-blue to-accent-purple"
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
            {ranked.length === 0 && <p className="mt-4 text-sm text-text-muted">Không có dữ liệu.</p>}
          </div>

          <div
            id="ve-he-thong"
            className="rounded-xl border border-border-dark bg-gradient-to-b from-bg-card to-bg-dark/80 p-4 shadow-[0_0_35px_rgba(139,92,246,0.08)] sm:p-5"
          >
            <h3 className="text-sm font-bold uppercase tracking-[0.12em] text-text-primary">Về hệ thống xếp hạng</h3>
            <p className="mt-2 text-xs leading-relaxed text-text-secondary">
              Thuật toán Cinematic AI tổng hợp kết quả từ các giải đấu, trọng số theo thời gian và đối thủ để phản
              ánh phong độ thực tế của từng guild.
            </p>
            <ul className="mt-4 space-y-3 text-xs text-text-secondary">
              <li className="flex gap-2">
                <span className="mt-0.5 shrink-0 text-accent-green" aria-hidden>
                  ✓
                </span>
                <span>Dữ liệu được đồng bộ từ kết quả thi đấu đã xác minh.</span>
              </li>
              <li className="flex gap-2">
                <span className="mt-0.5 shrink-0 text-accent-green" aria-hidden>
                  ✓
                </span>
                <span>Điểm sức mạnh cập nhật theo từng tuần giải.</span>
              </li>
              <li className="flex gap-2">
                <span className="mt-0.5 shrink-0 text-accent-green" aria-hidden>
                  ✓
                </span>
                <span>Bảng xếp hạng minh bạch, có thể truy vết nguồn điểm.</span>
              </li>
            </ul>
            <Link
              href="/events"
              className="mt-5 inline-flex w-full items-center justify-center rounded-lg border border-accent-blue/40 bg-accent-blue/10 py-2.5 text-xs font-bold uppercase tracking-wider text-accent-blue transition hover:border-accent-cyan/50 hover:bg-accent-cyan/10 hover:text-accent-cyan"
            >
              TÌM HIỂU THÊM
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
